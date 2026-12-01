package com.workconnect.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

import com.workconnect.dto.AddressResponse;
import com.workconnect.dto.BookingPhotoResponse;
import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.CategoryResponse;
import com.workconnect.dto.NotificationResponse;
import com.workconnect.dto.PaymentResponse;
import com.workconnect.dto.PortfolioPhotoResponse;
import com.workconnect.dto.ReviewResponse;
import com.workconnect.dto.StatusChangeResponse;
import com.workconnect.dto.UserResponse;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingPhoto;
import com.workconnect.entity.BookingStatusChange;
import com.workconnect.entity.Category;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.Notification;
import com.workconnect.entity.Payment;
import com.workconnect.entity.PortfolioPhoto;
import com.workconnect.entity.Review;
import com.workconnect.entity.User;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.repository.PaymentRepository;

/**
 *
 * DtoMapper
 * Turns database objects (entities) into the JSON shapes the React app expects (DTOs).
 * Keeping all of this in one class means each service stays short,
 * and the JSON shape is defined in one place.
 *
 * Ids are sent as text ("12") because the React app compares them with ids from the URL.
 *
 */

@Component
public class DtoMapper {

	private final PaymentRepository paymentRepository;

	public DtoMapper(PaymentRepository paymentRepository) {
		this.paymentRepository = paymentRepository;
	}

	public static String idText(Long id) {
		return id == null ? null : String.valueOf(id);
	}

	private static String textOrEmpty(String value) {
		return value == null ? "" : value;
	}

	// ---------- User ----------

	public UserResponse toUser(User user) {
		List<String> savedIds = new ArrayList<>();
		for (Long workerId : user.getSavedWorkerIds()) {
			savedIds.add(idText(workerId));
		}
		return new UserResponse(
			idText(user.getId()),
			user.getName(),
			user.getPhone(),
			textOrEmpty(user.getEmail()),
			EnumText.toText(user.getRole()),
			user.isBlocked(),
			textOrEmpty(user.getAvatarUrl()),
			user.getCreatedAt().toString(),
			savedIds
		);
	}

	// ---------- Category ----------

	public CategoryResponse toCategory(Category category) {
		return new CategoryResponse(idText(category.getId()), category.getName(), category.getSlug(), category.getIcon(), category.getColor());
	}

	// ---------- Worker ----------

	public WorkerResponse toWorker(WorkerProfile worker) {
		return toWorker(worker, null);
	}

	public WorkerResponse toWorker(WorkerProfile worker, List<Review> reviews) {
		List<String> categoryIds = new ArrayList<>();
		List<CategoryResponse> categories = new ArrayList<>();
		for (Category category : worker.getCategories()) {
			categoryIds.add(idText(category.getId()));
			categories.add(toCategory(category));
		}

		List<PortfolioPhotoResponse> portfolio = new ArrayList<>();
		for (PortfolioPhoto photo : worker.getPortfolio()) {
			portfolio.add(new PortfolioPhotoResponse(idText(photo.getId()), textOrEmpty(photo.getTitle()), textOrEmpty(photo.getUrl()), photo.getTone()));
		}

		List<ReviewResponse> reviewResponses = null;
		if (reviews != null) {
			reviewResponses = new ArrayList<>();
			for (Review review : reviews) {
				reviewResponses.add(toReview(review));
			}
		}

		User user = worker.getUser();
		return new WorkerResponse(
			idText(worker.getId()),
			idText(user.getId()),
			user.getName(),
			textOrEmpty(user.getAvatarUrl()),
			user.getCreatedAt().toString(),
			categoryIds,
			categories,
			worker.getExperienceYears(),
			textOrEmpty(worker.getCity()),
			textOrEmpty(worker.getArea()),
			textOrEmpty(worker.getPincode()),
			worker.getServiceRadiusKm(),
			EnumText.toText(worker.getPriceType()),
			worker.getPriceAmount(),
			new ArrayList<>(worker.getLanguages()),
			textOrEmpty(worker.getDescription()),
			portfolio,
			EnumText.toText(worker.getAvailability()),
			new ArrayList<>(worker.getWorkingDays()),
			EnumText.toText(worker.getVerificationStatus()),
			textOrEmpty(worker.getRejectionReason()),
			worker.getRatingAvg(),
			worker.getRatingCount(),
			worker.getCompletedJobs(),
			worker.getTotalEarnings(),
			reviewResponses
		);
	}

	// ---------- Review ----------

	public ReviewResponse toReview(Review review) {
		User customer = review.getCustomer();
		return new ReviewResponse(
			idText(review.getId()),
			review.getBooking() == null ? null : idText(review.getBooking().getId()),
			idText(review.getWorker().getId()),
			idText(customer.getId()),
			customer.getName(),
			textOrEmpty(customer.getAvatarUrl()),
			review.getRating(),
			textOrEmpty(review.getComment()),
			review.getCreatedAt().toString()
		);
	}

	// ---------- Booking ----------

	public BookingResponse toBooking(Booking booking) {
		User customer = booking.getCustomer();
		User workerUser = booking.getWorker().getUser();
		Category category = booking.getCategory();

		// Privacy rule: phone numbers only after the worker accepts
		boolean showContact = booking.getStatus().showsContactDetails();

		List<StatusChangeResponse> history = new ArrayList<>();
		for (BookingStatusChange change : booking.getStatusHistory()) {
			history.add(new StatusChangeResponse(EnumText.toText(change.getStatus()), change.getChangedAt().toString(), textOrEmpty(change.getNote())));
		}

		List<BookingPhotoResponse> photos = new ArrayList<>();
		for (BookingPhoto photo : booking.getPhotos()) {
			photos.add(new BookingPhotoResponse(idText(photo.getId()), photo.getUrl()));
		}

		AddressResponse address = new AddressResponse(
			booking.getAddressLine(),
			textOrEmpty(booking.getAddressArea()),
			booking.getAddressCity(),
			booking.getAddressPincode()
		);

		PaymentResponse payment = null;
		Optional<Payment> savedPayment = paymentRepository.findByBookingId(booking.getId());
		if (savedPayment.isPresent()) {
			payment = toPayment(savedPayment.get());
		}

		return new BookingResponse(
			idText(booking.getId()),
			idText(customer.getId()),
			idText(booking.getWorker().getId()),
			idText(category.getId()),
			category.getName(),
			category.getSlug(),
			booking.getDescription(),
			booking.getScheduledDate().toString(),
			EnumText.toText(booking.getTimeSlot()),
			address,
			booking.getAmount(),
			EnumText.toText(booking.getStatus()),
			history,
			textOrEmpty(booking.getCancelReason()),
			booking.isReviewed(),
			photos,
			booking.getCreatedAt().toString(),
			customer.getName(),
			textOrEmpty(customer.getAvatarUrl()),
			showContact ? customer.getPhone() : "",
			workerUser.getName(),
			textOrEmpty(workerUser.getAvatarUrl()),
			showContact ? workerUser.getPhone() : "",
			EnumText.toText(booking.getPaymentStatus()),
			payment
		);
	}

	// ---------- Payment ----------

	public PaymentResponse toPayment(Payment payment) {
		return new PaymentResponse(
			idText(payment.getId()),
			EnumText.toText(payment.getMethod()),
			payment.getAmount(),
			payment.getTransactionId(),
			textOrEmpty(payment.getDetails()),
			payment.getPaidAt().toString()
		);
	}

	// ---------- Notification ----------

	public NotificationResponse toNotification(Notification notification) {
		return new NotificationResponse(
			idText(notification.getId()),
			notification.getTitle(),
			textOrEmpty(notification.getMessage()),
			textOrEmpty(notification.getLink()),
			notification.isReadByUser(),
			notification.getCreatedAt().toString()
		);
	}
}
