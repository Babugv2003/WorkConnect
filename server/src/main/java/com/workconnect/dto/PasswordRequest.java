package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 *
 * PasswordRequest
 * Body of PATCH /api/account/password
 *
 */

public record PasswordRequest(
	@NotBlank(message = "Enter your current password") String currentPassword,
	@NotBlank(message = "Enter a new password") @Size(min = 6, message = "New password must be at least 6 characters") String newPassword
) {
}
