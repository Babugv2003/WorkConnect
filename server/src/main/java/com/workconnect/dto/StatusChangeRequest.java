package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;

/**
 *
 * StatusChangeRequest
 * Body of PATCH /api/bookings/{id}/status. finalAmount is optional, only when completing.
 *
 */

public record StatusChangeRequest(
	@NotBlank(message = "Status is missing") String status,
	String note,
	Integer finalAmount
) {
}
