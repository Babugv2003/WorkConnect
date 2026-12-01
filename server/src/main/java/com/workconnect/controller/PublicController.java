package com.workconnect.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.ActivityResponse;
import com.workconnect.dto.RecentReviewResponse;
import com.workconnect.service.PublicFeedService;

/**
 *
 * PublicController (no login needed, used by the Home page)
 * GET /api/public/recent-bookings
 * GET /api/public/recent-reviews
 * GET /api/public/health          quick "is the server running?" check
 *
 */

@RestController
@RequestMapping("/api/public")
public class PublicController {

	private final PublicFeedService publicFeedService;

	public PublicController(PublicFeedService publicFeedService) {
		this.publicFeedService = publicFeedService;
	}

	@GetMapping("/recent-bookings")
	public List<ActivityResponse> getRecentBookings() {
		return publicFeedService.getRecentBookings();
	}

	@GetMapping("/recent-reviews")
	public List<RecentReviewResponse> getRecentReviews() {
		return publicFeedService.getRecentReviews();
	}

	@GetMapping("/health")
	public String health() {
		return "WorkConnect server is running";
	}
}
