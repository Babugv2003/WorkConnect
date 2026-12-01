package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;

/**
 *
 * RescheduleRequest
 * Body of PATCH /api/bookings/{id}/schedule
 *
 */

public record RescheduleRequest(
	@NotBlank(message = "Pick a date") String scheduledDate,
	@NotBlank(message = "Pick a time slot") String timeSlot
) {
}
