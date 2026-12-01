package com.workconnect.controller;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.LoginRequest;
import com.workconnect.dto.LoginResponse;
import com.workconnect.dto.RegisterRequest;
import com.workconnect.service.AuthService;

/**
 *
 * AuthController
 * POST /api/auth/login
 * POST /api/auth/register
 *
 * Controllers only read the request and call a service. All rules live in the services.
 *
 */

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/login")
	public LoginResponse login(@Valid @RequestBody LoginRequest request) {
		return authService.login(request);
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public LoginResponse register(@Valid @RequestBody RegisterRequest request) {
		return authService.register(request);
	}
}
