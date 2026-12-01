package com.workconnect.service;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.PaymentRequest;
import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingStatus;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.Payment;
import com.workconnect.entity.PaymentMethod;
import com.workconnect.entity.PaymentStatus;
import com.workconnect.entity.Role;
import com.workconnect.entity.User;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.BookingRepository;
import com.workconnect.repository.PaymentRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * PaymentService
 * The customer pays after the job is completed: UPI, card or cash.
 *
 * IMPORTANT: this is a TEST payment flow. No real money moves.
 * To take real payments, connect a payment gateway (Razorpay, Stripe ...) here:
 * the gateway's checkout runs in the browser, and this method would only verify
 * the gateway's payment id before marking the booking as paid.
 *
 * We never receive or store a full card number. The browser sends only the last 4 digits and the brand.
 *
 */

@Service
public class PaymentService {

	private static final String UPI_PATTERN = "^[a-zA-Z0-9.\\-_]{2,64}@[a-zA-Z]{2,32}$";

	private static final DateTimeFormatter ID_FORMAT = DateTimeFormatter.ofPattern("yyMMddHHmmss");

	private final PaymentRepository paymentRepository;

	private final BookingRepository bookingRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final BookingService bookingService;

	private final AuthService authService;

	private final NotificationService notificationService;

	private final DtoMapper mapper;

	public PaymentService(PaymentRepository paymentRepository, BookingRepository bookingRepository, WorkerProfileRepository workerProfileRepository, BookingService bookingService, AuthService authService, NotificationService notificationService, DtoMapper mapper) {
		this.paymentRepository = paymentRepository;
		this.bookingRepository = bookingRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.bookingService = bookingService;
		this.authService = authService;
		this.notificationService = notificationService;
		this.mapper = mapper;
	}

	@Transactional
	public BookingResponse pay(PaymentRequest request, HttpServletRequest httpRequest) {
		User customer = authService.requireRole(httpRequest, Role.CUSTOMER);
		Booking booking = bookingService.findBooking(BookingService.parseId(request.bookingId()));

		// 1. Checks
		if (!booking.getCustomer().getId().equals(customer.getId())) {
			throw ApiException.notFound("Booking not found");
		}
		if (booking.getStatus() != BookingStatus.COMPLETED) {
			throw ApiException.badRequest("You can pay once the worker marks the job as completed");
		}
		if (booking.getPaymentStatus() == PaymentStatus.PAID) {
			throw ApiException.badRequest("This booking is already paid");
		}

		PaymentMethod method = EnumText.fromText(PaymentMethod.class, request.method(), "method");
		String details = getDetails(method, request);

		// 2. Save the payment
		Payment payment = new Payment();
		payment.setBooking(booking);
		payment.setCustomer(customer);
		payment.setMethod(method);
		payment.setAmount(booking.getAmount());
		payment.setTransactionId(createTransactionId());
		payment.setDetails(details);
		paymentRepository.save(payment);

		booking.setPaymentStatus(PaymentStatus.PAID);
		Booking saved = bookingRepository.save(booking);

		// 3. The worker earned this money
		WorkerProfile worker = booking.getWorker();
		worker.setTotalEarnings(worker.getTotalEarnings() + booking.getAmount());
		workerProfileRepository.save(worker);

		String howPaid = method == PaymentMethod.CASH ? "marked as paid in cash" : "paid by " + details;
		notificationService.send(worker.getUser(), "Payment received", customer.getName() + " " + howPaid + ": Rs " + booking.getAmount() + ".", "/worker/dashboard");

		return mapper.toBooking(saved);
	}

	/**
	 * Short text for the receipt, e.g. "UPI ravi@okaxis" or "Visa ending 1111".
	 */
	private String getDetails(PaymentMethod method, PaymentRequest request) {
		if (method == PaymentMethod.UPI) {
			String upiId = request.upiId() == null ? "" : request.upiId().trim();
			if (!upiId.matches(UPI_PATTERN)) {
				throw ApiException.badRequest("Enter a valid UPI ID, like name@okaxis");
			}
			return "UPI " + upiId;
		}

		if (method == PaymentMethod.CARD) {
			String last4 = request.cardLast4() == null ? "" : request.cardLast4().trim();
			if (!last4.matches("^[0-9]{4}$")) {
				throw ApiException.badRequest("Card details are missing");
			}
			String brand = request.cardBrand() == null || request.cardBrand().isBlank() ? "Card" : request.cardBrand().trim();
			return brand + " ending " + last4;
		}

		return "Cash to worker";
	}

	/**
	 * WC + date/time + 3 random digits, e.g. WC261201153012847
	 */
	private String createTransactionId() {
		String time = ZonedDateTime.now(ZoneId.of("Asia/Kolkata")).format(ID_FORMAT);
		int random = ThreadLocalRandom.current().nextInt(100, 1000);
		return "WC" + time + random;
	}
}
