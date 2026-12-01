package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;

/**
 *
 * AvailabilityRequest
 * Body of PATCH /api/workers/me/availability
 *
 */

public record AvailabilityRequest(
	@NotBlank(message = "Choose available or busy") String availability
) {
}
