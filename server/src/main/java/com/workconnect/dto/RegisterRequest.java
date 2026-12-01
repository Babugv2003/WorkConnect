package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 *
 * RegisterRequest
 * Body of POST /api/auth/register. role is "customer" or "worker".
 *
 */

public record RegisterRequest(
	@NotBlank(message = "Name is required") @Size(min = 3, max = 60, message = "Name must be 3 to 60 characters") String name,
	@Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit mobile number") String phone,
	@NotBlank(message = "Password is required") @Size(min = 6, message = "Password must be at least 6 characters") String password,
	@NotBlank(message = "Choose customer or worker") String role
) {
}
