package com.workconnect.controller;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.NotificationResponse;
import com.workconnect.service.NotificationService;

/**
 *
 * NotificationController
 * GET   /api/notifications
 * PATCH /api/notifications/read-all
 *
 */

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

	private final NotificationService notificationService;

	public NotificationController(NotificationService notificationService) {
		this.notificationService = notificationService;
	}

	@GetMapping
	public List<NotificationResponse> getMine(HttpServletRequest httpRequest) {
		return notificationService.getMyNotifications(httpRequest);
	}

	@PatchMapping("/read-all")
	public boolean markAllRead(HttpServletRequest httpRequest) {
		notificationService.markAllRead(httpRequest);
		return true;
	}
}
