package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 *
 * AccountRequest
 * Body of PATCH /api/account
 *
 */

public record AccountRequest(
	@NotBlank(message = "Name is required") @Size(min = 3, max = 60, message = "Name must be at least 3 characters") String name,
	String email
) {
}
