package com.workconnect.service;

import java.util.ArrayList;
import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.AdminDashboardResponse;
import com.workconnect.dto.AdminStatsResponse;
import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.CategoryCountResponse;
import com.workconnect.dto.UserResponse;
import com.workconnect.dto.VerifyWorkerRequest;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingStatus;
import com.workconnect.entity.Category;
import com.workconnect.entity.Role;
import com.workconnect.entity.User;
import com.workconnect.entity.VerificationStatus;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.BookingRepository;
import com.workconnect.repository.CategoryRepository;
import com.workconnect.repository.UserRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * AdminService
 * The admin panel: numbers, verify new workers, block users.
 *
 */

@Service
public class AdminService {

	private final UserRepository userRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final BookingRepository bookingRepository;

	private final CategoryRepository categoryRepository;

	private final AuthService authService;

	private final NotificationService notificationService;

	private final DtoMapper mapper;

	public AdminService(UserRepository userRepository, WorkerProfileRepository workerProfileRepository, BookingRepository bookingRepository, CategoryRepository categoryRepository, AuthService authService, NotificationService notificationService, DtoMapper mapper) {
		this.userRepository = userRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.bookingRepository = bookingRepository;
		this.categoryRepository = categoryRepository;
		this.authService = authService;
		this.notificationService = notificationService;
		this.mapper = mapper;
	}

	@Transactional(readOnly = true)
	public AdminDashboardResponse getDashboard(HttpServletRequest request) {
		authService.requireRole(request, Role.ADMIN);

		List<CategoryCountResponse> bookingsPerCategory = new ArrayList<>();
		for (Category category : categoryRepository.findAllByOrderByIdAsc()) {
			long count = bookingRepository.countByCategory(category);
			bookingsPerCategory.add(new CategoryCountResponse(DtoMapper.idText(category.getId()), category.getName(), category.getSlug(), count));
		}

		AdminStatsResponse stats = new AdminStatsResponse(
			userRepository.countByRole(Role.WORKER),
			userRepository.countByRole(Role.CUSTOMER),
			bookingRepository.count(),
			bookingRepository.countByStatus(BookingStatus.COMPLETED),
			workerProfileRepository.countByVerificationStatus(VerificationStatus.PENDING),
			bookingsPerCategory
		);

		List<WorkerResponse> workers = new ArrayList<>();
		for (WorkerProfile worker : workerProfileRepository.findAll()) {
			workers.add(mapper.toWorker(worker));
		}

		List<UserResponse> users = new ArrayList<>();
		for (User user : userRepository.findByRoleNotOrderByCreatedAtDesc(Role.ADMIN)) {
			users.add(mapper.toUser(user));
		}

		List<BookingResponse> bookings = new ArrayList<>();
		for (Booking booking : bookingRepository.findAllByOrderByCreatedAtDesc()) {
			bookings.add(mapper.toBooking(booking));
		}

		return new AdminDashboardResponse(stats, workers, users, bookings);
	}

	@Transactional
	public WorkerResponse verifyWorker(Long workerId, VerifyWorkerRequest request, HttpServletRequest httpRequest) {
		authService.requireRole(httpRequest, Role.ADMIN);
		WorkerProfile worker = workerProfileRepository.findById(workerId)
			.orElseThrow(() -> ApiException.notFound("Worker not found"));

		if (request.approve() && worker.getCategories().isEmpty()) {
			throw ApiException.badRequest("This worker has not filled the profile yet");
		}

		if (request.approve()) {
			worker.setVerificationStatus(VerificationStatus.APPROVED);
			worker.setRejectionReason("");
			notificationService.send(worker.getUser(), "Profile verified", "Customers can now find you in search.", "/worker/profile");
		} else {
			String reason = request.reason() == null || request.reason().isBlank() ? "Profile details are not clear" : request.reason().trim();
			worker.setVerificationStatus(VerificationStatus.REJECTED);
			worker.setRejectionReason(reason);
			notificationService.send(worker.getUser(), "Profile needs changes", "Reason: " + reason + ". Update your profile and it will be checked again.", "/worker/profile");
		}

		return mapper.toWorker(workerProfileRepository.save(worker));
	}

	@Transactional
	public UserResponse setBlocked(Long userId, boolean blocked, HttpServletRequest httpRequest) {
		authService.requireRole(httpRequest, Role.ADMIN);
		User user = userRepository.findById(userId)
			.orElseThrow(() -> ApiException.notFound("User not found"));
		if (user.getRole() == Role.ADMIN) {
			throw ApiException.notFound("User not found");
		}
		user.setBlocked(blocked);
		return mapper.toUser(userRepository.save(user));
	}
}
