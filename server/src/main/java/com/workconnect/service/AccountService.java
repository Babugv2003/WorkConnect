package com.workconnect.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.AccountRequest;
import com.workconnect.dto.PasswordRequest;
import com.workconnect.dto.UserResponse;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.entity.User;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.UserRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * AccountService
 * Things every logged-in user can do on the "My account" page:
 * change name/email, profile photo, password, and the saved workers list.
 *
 */

@Service
public class AccountService {

	private static final String EMAIL_PATTERN = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";

	private final UserRepository userRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final AuthService authService;

	private final FileStorageService fileStorageService;

	private final PasswordEncoder passwordEncoder;

	private final DtoMapper mapper;

	public AccountService(UserRepository userRepository, WorkerProfileRepository workerProfileRepository, AuthService authService, FileStorageService fileStorageService, PasswordEncoder passwordEncoder, DtoMapper mapper) {
		this.userRepository = userRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.authService = authService;
		this.fileStorageService = fileStorageService;
		this.passwordEncoder = passwordEncoder;
		this.mapper = mapper;
	}

	@Transactional(readOnly = true)
	public UserResponse getMe(HttpServletRequest request) {
		return mapper.toUser(authService.getCurrentUser(request));
	}

	@Transactional
	public UserResponse updateAccount(AccountRequest changes, HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		String email = changes.email() == null ? "" : changes.email().trim().toLowerCase();

		if (!email.isEmpty() && !email.matches(EMAIL_PATTERN)) {
			throw ApiException.badRequest("Enter a valid email");
		}
		if (!email.isEmpty() && userRepository.existsByEmailAndIdNot(email, user.getId())) {
			throw ApiException.conflict("This email is used by another account");
		}

		user.setName(changes.name().trim());
		user.setEmail(email);
		return mapper.toUser(userRepository.save(user));
	}

	@Transactional
	public UserResponse uploadAvatar(String dataUrl, HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		String newUrl = fileStorageService.savePhoto(dataUrl, "avatars");
		fileStorageService.deletePhoto(user.getAvatarUrl());
		user.setAvatarUrl(newUrl);
		return mapper.toUser(userRepository.save(user));
	}

	@Transactional
	public UserResponse removeAvatar(HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		fileStorageService.deletePhoto(user.getAvatarUrl());
		user.setAvatarUrl("");
		return mapper.toUser(userRepository.save(user));
	}

	@Transactional
	public void changePassword(PasswordRequest passwords, HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		if (!passwordEncoder.matches(passwords.currentPassword(), user.getPasswordHash())) {
			throw ApiException.badRequest("Current password is wrong");
		}
		if (passwords.newPassword().equals(passwords.currentPassword())) {
			throw ApiException.badRequest("New password must be different from the current one");
		}
		user.setPasswordHash(passwordEncoder.encode(passwords.newPassword()));
		userRepository.save(user);
	}

	/**
	 * Saved workers, newest saved first.
	 */
	@Transactional(readOnly = true)
	public List<WorkerResponse> getSavedWorkers(HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		List<WorkerResponse> result = new ArrayList<>();
		List<Long> ids = user.getSavedWorkerIds();
		for (int index = ids.size() - 1; index >= 0; index--) {
			Optional<WorkerProfile> worker = workerProfileRepository.findById(ids.get(index));
			if (worker.isPresent()) {
				result.add(mapper.toWorker(worker.get()));
			}
		}
		return result;
	}

	/**
	 * Saves the worker if not saved yet, otherwise removes it. Returns the updated user.
	 */
	@Transactional
	public UserResponse toggleSavedWorker(Long workerId, HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		if (!workerProfileRepository.existsById(workerId)) {
			throw ApiException.notFound("Worker not found");
		}

		if (user.getSavedWorkerIds().contains(workerId)) {
			user.getSavedWorkerIds().remove(workerId);
		} else {
			user.getSavedWorkerIds().add(workerId);
		}
		return mapper.toUser(userRepository.save(user));
	}
}
