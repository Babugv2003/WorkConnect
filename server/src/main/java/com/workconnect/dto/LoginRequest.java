package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;

/**
 *
 * LoginRequest
 * Body of POST /api/auth/login
 *
 */

public record LoginRequest(
	@NotBlank(message = "Enter your mobile number") String phone,
	@NotBlank(message = "Enter your password") String password
) {
}
