package com.workconnect.dto;

import java.util.List;

/**
 *
 * AdminDashboardResponse
 * Everything the admin panel needs in one answer.
 *
 */

public record AdminDashboardResponse(
	AdminStatsResponse stats,
	List<WorkerResponse> workers,
	List<UserResponse> users,
	List<BookingResponse> bookings
) {
}
