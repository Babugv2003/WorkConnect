package com.workconnect.dto;

import java.util.List;

/**
 *
 * AdminStatsResponse
 * Numbers at the top of the admin panel.
 *
 */

public record AdminStatsResponse(
	long totalWorkers,
	long totalCustomers,
	long totalBookings,
	long completedBookings,
	long pendingVerifications,
	List<CategoryCountResponse> bookingsPerCategory
) {
}
