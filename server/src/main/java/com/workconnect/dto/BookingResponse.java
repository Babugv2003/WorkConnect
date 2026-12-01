package com.workconnect.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 *
 * BookingResponse
 * A booking with names, photos and payment.
 * Phone numbers are empty until the worker accepts (privacy).
 * (@JsonProperty keeps the "is" in the JSON name, e.g. "isReviewed": true)
 *
 */

public record BookingResponse(
	String id,
	String customerId,
	String workerId,
	String categoryId,
	String categoryName,
	String categorySlug,
	String description,
	String scheduledDate,
	String timeSlot,
	AddressResponse address,
	int amount,
	String status,
	List<StatusChangeResponse> statusHistory,
	String cancelReason,
	@JsonProperty("isReviewed") boolean isReviewed,
	List<BookingPhotoResponse> photos,
	String createdAt,
	String customerName,
	String customerAvatar,
	String customerPhone,
	String workerName,
	String workerAvatar,
	String workerPhone,
	String paymentStatus,
	PaymentResponse payment
) {
}
