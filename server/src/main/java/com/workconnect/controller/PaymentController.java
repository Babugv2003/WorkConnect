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
import com.workconnect.dto.PaymentRequest;
import com.workconnect.service.PaymentService;

/**
 *
 * PaymentController
 * POST /api/payments   customer pays a completed booking (test mode, no real money)
 *
 */

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

	private final PaymentService paymentService;

	public PaymentController(PaymentService paymentService) {
		this.paymentService = paymentService;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public BookingResponse pay(@Valid @RequestBody PaymentRequest request, HttpServletRequest httpRequest) {
		return paymentService.pay(request, httpRequest);
	}
}
