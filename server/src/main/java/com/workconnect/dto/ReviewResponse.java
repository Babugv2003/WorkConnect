package com.workconnect.dto;

/**
 *
 * ReviewResponse
 * A review shown on the worker profile.
 *
 */

public record ReviewResponse(
	String id,
	String bookingId,
	String workerId,
	String customerId,
	String customerName,
	String customerAvatar,
	int rating,
	String comment,
	String createdAt
) {
}
