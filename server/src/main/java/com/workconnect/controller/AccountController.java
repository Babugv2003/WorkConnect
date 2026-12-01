package com.workconnect.controller;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.AccountRequest;
import com.workconnect.dto.PasswordRequest;
import com.workconnect.dto.PhotoRequest;
import com.workconnect.dto.UserResponse;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.service.AccountService;

/**
 *
 * AccountController (any logged-in user)
 * GET    /api/account
 * PATCH  /api/account                                   name, email
 * PUT    /api/account/avatar                            {"url": "data:image/jpeg;base64,..."}
 * DELETE /api/account/avatar
 * PATCH  /api/account/password
 * GET    /api/account/saved-workers
 * POST   /api/account/saved-workers/{workerId}/toggle
 *
 */

@RestController
@RequestMapping("/api/account")
public class AccountController {

	private final AccountService accountService;

	public AccountController(AccountService accountService) {
		this.accountService = accountService;
	}

	@GetMapping
	public UserResponse getMe(HttpServletRequest httpRequest) {
		return accountService.getMe(httpRequest);
	}

	@PatchMapping
	public UserResponse update(@Valid @RequestBody AccountRequest request, HttpServletRequest httpRequest) {
		return accountService.updateAccount(request, httpRequest);
	}

	@PutMapping("/avatar")
	public UserResponse uploadAvatar(@Valid @RequestBody PhotoRequest request, HttpServletRequest httpRequest) {
		return accountService.uploadAvatar(request.url(), httpRequest);
	}

	@DeleteMapping("/avatar")
	public UserResponse removeAvatar(HttpServletRequest httpRequest) {
		return accountService.removeAvatar(httpRequest);
	}

	@PatchMapping("/password")
	public boolean changePassword(@Valid @RequestBody PasswordRequest request, HttpServletRequest httpRequest) {
		accountService.changePassword(request, httpRequest);
		return true;
	}

	@GetMapping("/saved-workers")
	public List<WorkerResponse> getSavedWorkers(HttpServletRequest httpRequest) {
		return accountService.getSavedWorkers(httpRequest);
	}

	@PostMapping("/saved-workers/{workerId}/toggle")
	public UserResponse toggleSavedWorker(@PathVariable Long workerId, HttpServletRequest httpRequest) {
		return accountService.toggleSavedWorker(workerId, httpRequest);
	}
}
