package com.workconnect.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 *
 * BookingRequest
 * Body of POST /api/bookings
 *
 */

public record BookingRequest(
	@NotBlank(message = "Worker is missing") String workerId,
	String categoryId,
	@NotBlank(message = "Describe the work") @Size(min = 10, max = 500, message = "Describe the work in 10 to 500 characters") String description,
	@NotBlank(message = "Pick a date") String scheduledDate,
	@NotBlank(message = "Pick a time slot") String timeSlot,
	@Valid @NotNull(message = "Address is required") AddressRequest address,
	List<PhotoRequest> photos
) {
}
