package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;

/**
 *
 * PaymentRequest
 * Body of POST /api/payments.
 * method: "upi", "card" or "cash". For cards only the last 4 digits and brand are sent.
 *
 */

public record PaymentRequest(
	@NotBlank(message = "Booking is missing") String bookingId,
	@NotBlank(message = "Choose a payment method") String method,
	String upiId,
	String cardLast4,
	String cardBrand
) {
}
