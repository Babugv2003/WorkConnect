package com.workconnect.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.BookingRequest;
import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.PhotoRequest;
import com.workconnect.dto.RescheduleRequest;
import com.workconnect.dto.StatusChangeRequest;
import com.workconnect.entity.Availability;
import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingPhoto;
import com.workconnect.entity.BookingStatus;
import com.workconnect.entity.BookingStatusChange;
import com.workconnect.entity.Category;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.PaymentStatus;
import com.workconnect.entity.Role;
import com.workconnect.entity.TimeSlot;
import com.workconnect.entity.User;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.BookingRepository;
import com.workconnect.repository.CategoryRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * BookingService
 * The life of a booking:
 *
 *   customer books        -> PENDING
 *   worker accepts        -> ACCEPTED      (now both can see each other's phone number)
 *   worker starts         -> IN_PROGRESS
 *   worker completes      -> COMPLETED     (worker may enter the final bill, customer can pay + review)
 *
 *   PENDING can be REJECTED by the worker, and most steps can be CANCELLED.
 *   Who may do which step is written in BookingStatus.canChange().
 *
 */

@Service
public class BookingService {

	private static final int MAX_BOOKING_PHOTOS = 3;

	private final BookingRepository bookingRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final CategoryRepository categoryRepository;

	private final AuthService authService;

	private final NotificationService notificationService;

	private final FileStorageService fileStorageService;

	private final DtoMapper mapper;

	public BookingService(BookingRepository bookingRepository, WorkerProfileRepository workerProfileRepository, CategoryRepository categoryRepository, AuthService authService, NotificationService notificationService, FileStorageService fileStorageService, DtoMapper mapper) {
		this.bookingRepository = bookingRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.categoryRepository = categoryRepository;
		this.authService = authService;
		this.notificationService = notificationService;
		this.fileStorageService = fileStorageService;
		this.mapper = mapper;
	}

	// ==================== Create ====================

	@Transactional
	public BookingResponse create(BookingRequest request, HttpServletRequest httpRequest) {
		User customer = authService.requireRole(httpRequest, Role.CUSTOMER);

		WorkerProfile worker = workerProfileRepository.findById(parseId(request.workerId()))
			.orElseThrow(() -> ApiException.notFound("Worker not found"));
		if (worker.getAvailability() != Availability.AVAILABLE) {
			throw ApiException.badRequest("This worker is busy right now. Please try another worker.");
		}

		LocalDate date = parseDate(request.scheduledDate());
		if (date.isBefore(LocalDate.now())) {
			throw ApiException.badRequest("Date cannot be in the past");
		}

		boolean alreadyOpen = bookingRepository.existsByCustomerIdAndWorkerIdAndStatus(customer.getId(), worker.getId(), BookingStatus.PENDING);
		if (alreadyOpen) {
			throw ApiException.badRequest("You already have a pending request with this worker");
		}

		List<PhotoRequest> photos = request.photos() == null ? new ArrayList<>() : request.photos();
		if (photos.size() > MAX_BOOKING_PHOTOS) {
			throw ApiException.badRequest("You can attach up to " + MAX_BOOKING_PHOTOS + " photos");
		}

		Booking booking = new Booking();
		booking.setCustomer(customer);
		booking.setWorker(worker);
		booking.setCategory(pickCategory(request.categoryId(), worker));
		booking.setDescription(request.description().trim());
		booking.setScheduledDate(date);
		booking.setTimeSlot(EnumText.fromText(TimeSlot.class, request.timeSlot(), "timeSlot"));
		booking.setAddressLine(request.address().line().trim());
		booking.setAddressArea(request.address().area() == null ? "" : request.address().area().trim());
		booking.setAddressCity(request.address().city().trim());
		booking.setAddressPincode(request.address().pincode());
		booking.setAmount(worker.getPriceAmount());
		booking.setStatus(BookingStatus.PENDING);
		booking.setPaymentStatus(PaymentStatus.UNPAID);
		booking.setReviewed(false);
		addHistory(booking, BookingStatus.PENDING, "");

		for (PhotoRequest photo : photos) {
			BookingPhoto bookingPhoto = new BookingPhoto();
			bookingPhoto.setBooking(booking);
			bookingPhoto.setUrl(fileStorageService.savePhoto(photo.url(), "bookings"));
			booking.getPhotos().add(bookingPhoto);
		}

		Booking saved = bookingRepository.save(booking);

		String photoText = "";
		if (photos.size() == 1) {
			photoText = " with 1 photo";
		} else if (photos.size() > 1) {
			photoText = " with " + photos.size() + " photos";
		}
		notificationService.send(worker.getUser(), "New booking request", customer.getName() + " sent you a booking request" + photoText + ".", "/worker/dashboard");

		return mapper.toBooking(saved);
	}

	// ==================== Read ====================

	/**
	 * Customer: bookings they made. Worker: bookings they received. Admin: all bookings.
	 */
	@Transactional(readOnly = true)
	public List<BookingResponse> getMyBookings(HttpServletRequest httpRequest) {
		User user = authService.getCurrentUser(httpRequest);
		List<Booking> bookings;

		if (user.getRole() == Role.CUSTOMER) {
			bookings = bookingRepository.findByCustomerIdOrderByCreatedAtDesc(user.getId());
		} else if (user.getRole() == Role.WORKER) {
			WorkerProfile worker = workerProfileRepository.findByUserId(user.getId())
				.orElseThrow(() -> ApiException.notFound("Profile not found"));
			bookings = bookingRepository.findByWorkerIdOrderByCreatedAtDesc(worker.getId());
		} else {
			bookings = bookingRepository.findAllByOrderByCreatedAtDesc();
		}

		List<BookingResponse> result = new ArrayList<>();
		for (Booking booking : bookings) {
			result.add(mapper.toBooking(booking));
		}
		return result;
	}

	@Transactional(readOnly = true)
	public BookingResponse getOne(Long bookingId, HttpServletRequest httpRequest) {
		User user = authService.getCurrentUser(httpRequest);
		Booking booking = findBooking(bookingId);
		checkIsPartOfBooking(booking, user);
		return mapper.toBooking(booking);
	}

	// ==================== Change status ====================

	@Transactional
	public BookingResponse changeStatus(Long bookingId, StatusChangeRequest request, HttpServletRequest httpRequest) {
		User user = authService.getCurrentUser(httpRequest);
		Booking booking = findBooking(bookingId);
		checkIsPartOfBooking(booking, user);

		BookingStatus newStatus = EnumText.fromText(BookingStatus.class, request.status(), "status");
		if (!BookingStatus.canChange(booking.getStatus(), newStatus, user.getRole())) {
			throw ApiException.badRequest("You cannot change this booking from " + getLabel(booking.getStatus()) + " to " + getLabel(newStatus));
		}

		String note = request.note() == null ? "" : request.note().trim();
		booking.setStatus(newStatus);
		addHistory(booking, newStatus, note);

		if (newStatus == BookingStatus.CANCELLED) {
			booking.setCancelReason(note);
		}

		if (newStatus == BookingStatus.COMPLETED) {
			// The worker can enter the final bill (e.g. extra parts were needed)
			if (request.finalAmount() != null) {
				if (request.finalAmount() < 0 || request.finalAmount() > 500000) {
					throw ApiException.badRequest("Enter a valid final amount");
				}
				booking.setAmount(request.finalAmount());
			}
			WorkerProfile worker = booking.getWorker();
			worker.setCompletedJobs(worker.getCompletedJobs() + 1);
			workerProfileRepository.save(worker);
		}

		Booking saved = bookingRepository.save(booking);
		notifyOtherPerson(saved, user, "Booking " + getLabel(newStatus).toLowerCase(), "marked " + (user.getRole() == Role.WORKER ? "your booking" : "a booking") + " as " + getLabel(newStatus) + ".");
		return mapper.toBooking(saved);
	}

	/**
	 * Customer (or worker) moves the visit to another day / time slot.
	 * Allowed while the job has not started yet.
	 */
	@Transactional
	public BookingResponse reschedule(Long bookingId, RescheduleRequest request, HttpServletRequest httpRequest) {
		User user = authService.getCurrentUser(httpRequest);
		Booking booking = findBooking(bookingId);
		checkIsPartOfBooking(booking, user);

		boolean canMove = booking.getStatus() == BookingStatus.PENDING || booking.getStatus() == BookingStatus.ACCEPTED;
		if (!canMove) {
			throw ApiException.badRequest("Only bookings that have not started can be rescheduled");
		}

		LocalDate date = parseDate(request.scheduledDate());
		if (date.isBefore(LocalDate.now())) {
			throw ApiException.badRequest("Date cannot be in the past");
		}
		TimeSlot timeSlot = EnumText.fromText(TimeSlot.class, request.timeSlot(), "timeSlot");

		booking.setScheduledDate(date);
		booking.setTimeSlot(timeSlot);
		Booking saved = bookingRepository.save(booking);

		notifyOtherPerson(saved, user, "Visit rescheduled", "moved the visit to " + date + " (" + EnumText.toText(timeSlot) + ").");
		return mapper.toBooking(saved);
	}

	// ==================== Helpers ====================

	public Booking findBooking(Long bookingId) {
		return bookingRepository.findById(bookingId)
			.orElseThrow(() -> ApiException.notFound("Booking not found"));
	}

	/**
	 * Only the customer, the worker of this booking, or an admin may see or change it.
	 */
	private void checkIsPartOfBooking(Booking booking, User user) {
		boolean isCustomer = booking.getCustomer().getId().equals(user.getId());
		boolean isWorker = booking.getWorker().getUser().getId().equals(user.getId());
		boolean isAdmin = user.getRole() == Role.ADMIN;
		if (!isCustomer && !isWorker && !isAdmin) {
			throw ApiException.forbidden("This is not your booking");
		}
	}

	private void notifyOtherPerson(Booking booking, User changedBy, String title, String action) {
		if (changedBy.getRole() == Role.WORKER) {
			notificationService.send(booking.getCustomer(), title, changedBy.getName() + " " + action, "/bookings/" + booking.getId());
		} else {
			notificationService.send(booking.getWorker().getUser(), title, changedBy.getName() + " " + action, "/bookings/" + booking.getId());
		}
	}

	private void addHistory(Booking booking, BookingStatus status, String note) {
		BookingStatusChange change = new BookingStatusChange();
		change.setBooking(booking);
		change.setStatus(status);
		change.setNote(note);
		change.setChangedAt(Instant.now());
		booking.getStatusHistory().add(change);
	}

	/**
	 * The category the customer picked, or the worker's first category.
	 */
	private Category pickCategory(String categoryId, WorkerProfile worker) {
		if (categoryId != null && !categoryId.isBlank()) {
			return categoryRepository.findById(parseId(categoryId))
				.orElseThrow(() -> ApiException.badRequest("Unknown category"));
		}
		if (worker.getCategories().isEmpty()) {
			throw ApiException.badRequest("This worker has no category yet");
		}
		return worker.getCategories().get(0);
	}

	public static String getLabel(BookingStatus status) {
		switch (status) {
			case PENDING:
				return "Pending";
			case ACCEPTED:
				return "Accepted";
			case REJECTED:
				return "Rejected";
			case IN_PROGRESS:
				return "In Progress";
			case COMPLETED:
				return "Completed";
			default:
				return "Cancelled";
		}
	}

	public static Long parseId(String id) {
		try {
			return Long.valueOf(id);
		} catch (NumberFormatException exception) {
			throw ApiException.badRequest("Invalid id: " + id);
		}
	}

	private LocalDate parseDate(String text) {
		try {
			return LocalDate.parse(text);
		} catch (DateTimeParseException exception) {
			throw ApiException.badRequest("Date must look like 2026-12-31");
		}
	}
}
