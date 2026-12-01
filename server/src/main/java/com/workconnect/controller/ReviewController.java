package com.workconnect.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.ReviewRequest;
import com.workconnect.service.ReviewService;

/**
 *
 * ReviewController
 * POST /api/reviews   customer rates a completed booking
 *
 */

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

	private final ReviewService reviewService;

	public ReviewController(ReviewService reviewService) {
		this.reviewService = reviewService;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public BookingResponse addReview(@Valid @RequestBody ReviewRequest request, HttpServletRequest httpRequest) {
		return reviewService.addReview(request, httpRequest);
	}
}
