package com.workconnect.service;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.LoginRequest;
import com.workconnect.dto.LoginResponse;
import com.workconnect.dto.RegisterRequest;
import com.workconnect.entity.Availability;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.PriceType;
import com.workconnect.entity.Role;
import com.workconnect.entity.User;
import com.workconnect.entity.VerificationStatus;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.UserRepository;
import com.workconnect.repository.WorkerProfileRepository;
import com.workconnect.security.AuthFilter;
import com.workconnect.security.JwtService;

/**
 *
 * AuthService
 * - register / login, which return a token + user
 * - getCurrentUser(request): "who is calling?", used by every protected service method
 * - requireRole(request, role): same, but also checks the role
 *
 */

@Service
public class AuthService {

	private final UserRepository userRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final PasswordEncoder passwordEncoder;

	private final JwtService jwtService;

	private final DtoMapper mapper;

	public AuthService(UserRepository userRepository, WorkerProfileRepository workerProfileRepository, PasswordEncoder passwordEncoder, JwtService jwtService, DtoMapper mapper) {
		this.userRepository = userRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
		this.mapper = mapper;
	}

	@Transactional(readOnly = true)
	public LoginResponse login(LoginRequest request) {
		User user = userRepository.findByPhone(request.phone().trim())
			.orElseThrow(() -> ApiException.unauthorized("Wrong phone number or password"));

		if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
			throw ApiException.unauthorized("Wrong phone number or password");
		}
		if (user.isBlocked()) {
			throw ApiException.forbidden("Your account is blocked. Contact support.");
		}

		return new LoginResponse(jwtService.createToken(user), mapper.toUser(user));
	}

	@Transactional
	public LoginResponse register(RegisterRequest request) {
		Role role = EnumText.fromText(Role.class, request.role(), "role");
		if (role == Role.ADMIN) {
			throw ApiException.badRequest("Choose customer or worker");
		}
		String phone = request.phone().trim();
		if (userRepository.existsByPhone(phone)) {
			throw ApiException.conflict("This phone number is already registered");
		}

		User user = new User();
		user.setName(request.name().trim());
		user.setPhone(phone);
		user.setEmail("");
		user.setPasswordHash(passwordEncoder.encode(request.password()));
		user.setRole(role);
		user.setBlocked(false);
		User savedUser = userRepository.save(user);

		// A new worker gets an empty profile. It is hidden from search until filled and approved.
		if (role == Role.WORKER) {
			WorkerProfile profile = new WorkerProfile();
			profile.setUser(savedUser);
			profile.setServiceRadiusKm(10);
			profile.setPriceType(PriceType.DAY);
			profile.setAvailability(Availability.AVAILABLE);
			profile.setVerificationStatus(VerificationStatus.PENDING);
			profile.getWorkingDays().addAll(List.of("mon", "tue", "wed", "thu", "fri", "sat"));
			workerProfileRepository.save(profile);
		}

		return new LoginResponse(jwtService.createToken(savedUser), mapper.toUser(savedUser));
	}

	/**
	 * The logged-in user, or an error if there is no valid token.
	 */
	public User getCurrentUser(HttpServletRequest request) {
		User user = getCurrentUserOrNull(request);
		if (user == null) {
			throw ApiException.unauthorized("Please login to continue");
		}
		if (user.isBlocked()) {
			throw ApiException.forbidden("Your account is blocked. Contact support.");
		}
		return user;
	}

	/**
	 * The logged-in user, or null for guests (used by public pages).
	 */
	public User getCurrentUserOrNull(HttpServletRequest request) {
		Object userId = request.getAttribute(AuthFilter.USER_ID_ATTRIBUTE);
		if (userId == null) {
			return null;
		}
		return userRepository.findById((Long) userId).orElse(null);
	}

	public User requireRole(HttpServletRequest request, Role role) {
		User user = getCurrentUser(request);
		if (user.getRole() != role) {
			throw ApiException.forbidden("You are not allowed to do this");
		}
		return user;
	}
}
