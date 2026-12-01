package com.workconnect.dto;

/**
 *
 * ActivityResponse
 * One item of the public "recent bookings" feed (first name + initial only).
 *
 */

public record ActivityResponse(
	String id,
	String customer,
	String categoryName,
	String categoryIcon,
	String categorySlug,
	String area,
	String city,
	String status,
	String createdAt
) {
}
