package com.workconnect.dto;

/**
 *
 * CategoryCountResponse
 * Number of bookings for one category (admin chart).
 *
 */

public record CategoryCountResponse(
	String id,
	String name,
	String slug,
	long count
) {
}
