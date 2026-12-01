package com.workconnect.controller;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.BookingRequest;
import com.workconnect.dto.BookingResponse;
import com.workconnect.dto.RescheduleRequest;
import com.workconnect.dto.StatusChangeRequest;
import com.workconnect.service.BookingService;

/**
 *
 * BookingController
 * POST  /api/bookings                  customer books a worker
 * GET   /api/bookings/me               my bookings (customer, worker or admin)
 * GET   /api/bookings/{id}             one booking with its timeline
 * PATCH /api/bookings/{id}/status      accept, start, complete, cancel ...
 * PATCH /api/bookings/{id}/schedule    move to another date / time slot
 *
 */

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

	private final BookingService bookingService;

	public BookingController(BookingService bookingService) {
		this.bookingService = bookingService;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public BookingResponse create(@Valid @RequestBody BookingRequest request, HttpServletRequest httpRequest) {
		return bookingService.create(request, httpRequest);
	}

	@GetMapping("/me")
	public List<BookingResponse> getMyBookings(HttpServletRequest httpRequest) {
		return bookingService.getMyBookings(httpRequest);
	}

	@GetMapping("/{bookingId}")
	public BookingResponse getOne(@PathVariable Long bookingId, HttpServletRequest httpRequest) {
		return bookingService.getOne(bookingId, httpRequest);
	}

	@PatchMapping("/{bookingId}/status")
	public BookingResponse changeStatus(@PathVariable Long bookingId, @Valid @RequestBody StatusChangeRequest request, HttpServletRequest httpRequest) {
		return bookingService.changeStatus(bookingId, request, httpRequest);
	}

	@PatchMapping("/{bookingId}/schedule")
	public BookingResponse reschedule(@PathVariable Long bookingId, @Valid @RequestBody RescheduleRequest request, HttpServletRequest httpRequest) {
		return bookingService.reschedule(bookingId, request, httpRequest);
	}
}
