package com.workconnect.dto;

/**
 *
 * PaymentResponse
 * Payment details shown on the receipt.
 *
 */

public record PaymentResponse(
	String id,
	String method,
	int amount,
	String transactionId,
	String details,
	String paidAt
) {
}
