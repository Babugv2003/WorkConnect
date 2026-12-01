package com.workconnect.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

/**
 *
 * ReviewRequest
 * Body of POST /api/reviews
 *
 */

public record ReviewRequest(
	@NotBlank(message = "Booking is missing") String bookingId,
	@Min(value = 1, message = "Rating must be 1 to 5") @Max(value = 5, message = "Rating must be 1 to 5") int rating,
	String comment
) {
}
