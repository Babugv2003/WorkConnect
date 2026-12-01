package com.workconnect.service;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.ReviewRequest;
import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingStatus;
import com.workconnect.entity.Review;
import com.workconnect.entity.Role;
import com.workconnect.entity.User;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.BookingRepository;
import com.workconnect.repository.ReviewRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * ReviewService
 * A customer can review a booking once, after it is completed.
 * The worker's average rating is updated right away.
 *
 */

@Service
public class ReviewService {

	private final ReviewRepository reviewRepository;

	private final BookingRepository bookingRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final BookingService bookingService;

	private final AuthService authService;

	private final NotificationService notificationService;

	private final DtoMapper mapper;

	public ReviewService(ReviewRepository reviewRepository, BookingRepository bookingRepository, WorkerProfileRepository workerProfileRepository, BookingService bookingService, AuthService authService, NotificationService notificationService, DtoMapper mapper) {
		this.reviewRepository = reviewRepository;
		this.bookingRepository = bookingRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.bookingService = bookingService;
		this.authService = authService;
		this.notificationService = notificationService;
		this.mapper = mapper;
	}

	@Transactional
	public BookingResponse addReview(ReviewRequest request, HttpServletRequest httpRequest) {
		User customer = authService.requireRole(httpRequest, Role.CUSTOMER);
		Booking booking = bookingService.findBooking(BookingService.parseId(request.bookingId()));

		if (!booking.getCustomer().getId().equals(customer.getId())) {
			throw ApiException.notFound("Booking not found");
		}
		if (booking.getStatus() != BookingStatus.COMPLETED) {
			throw ApiException.badRequest("You can review only after the job is completed");
		}
		if (booking.isReviewed()) {
			throw ApiException.badRequest("You already reviewed this job");
		}

		WorkerProfile worker = booking.getWorker();

		Review review = new Review();
		review.setBooking(booking);
		review.setCustomer(customer);
		review.setWorker(worker);
		review.setRating(request.rating());
		review.setComment(request.comment() == null ? "" : request.comment().trim());
		reviewRepository.save(review);

		// New average = (old total + new rating) / (old count + 1), rounded to 1 decimal
		double oldTotal = worker.getRatingAvg() * worker.getRatingCount();
		int newCount = worker.getRatingCount() + 1;
		double newAverage = (oldTotal + request.rating()) / newCount;
		worker.setRatingCount(newCount);
		worker.setRatingAvg(Math.round(newAverage * 10) / 10.0);
		workerProfileRepository.save(worker);

		booking.setReviewed(true);
		Booking saved = bookingRepository.save(booking);

		notificationService.send(worker.getUser(), "New " + request.rating() + "-star review", customer.getName() + " rated your work " + request.rating() + " stars.", "/worker/dashboard");
		return mapper.toBooking(saved);
	}
}
