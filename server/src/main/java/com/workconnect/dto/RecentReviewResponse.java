package com.workconnect.dto;

/**
 *
 * RecentReviewResponse
 * One item of the public "what customers say" list.
 *
 */

public record RecentReviewResponse(
	String id,
	int rating,
	String comment,
	String createdAt,
	String customer,
	String customerAvatar,
	String workerId,
	String workerName,
	String categorySlug,
	String categoryName,
	String city
) {
}
