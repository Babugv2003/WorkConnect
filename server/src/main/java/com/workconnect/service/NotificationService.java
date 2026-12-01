package com.workconnect.service;

import java.util.ArrayList;
import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.NotificationResponse;
import com.workconnect.entity.Notification;
import com.workconnect.entity.User;
import com.workconnect.repository.NotificationRepository;

/**
 *
 * NotificationService
 * Other services call send(...) when something happens (new booking, payment received ...).
 * The bell icon in the header reads them with getMyNotifications(...).
 *
 */

@Service
public class NotificationService {

	private final NotificationRepository notificationRepository;

	private final AuthService authService;

	private final DtoMapper mapper;

	public NotificationService(NotificationRepository notificationRepository, AuthService authService, DtoMapper mapper) {
		this.notificationRepository = notificationRepository;
		this.authService = authService;
		this.mapper = mapper;
	}

	public void send(User user, String title, String message, String link) {
		Notification notification = new Notification();
		notification.setUser(user);
		notification.setTitle(title);
		notification.setMessage(message);
		notification.setLink(link);
		notification.setReadByUser(false);
		notificationRepository.save(notification);
	}

	@Transactional(readOnly = true)
	public List<NotificationResponse> getMyNotifications(HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		List<NotificationResponse> result = new ArrayList<>();
		for (Notification notification : notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())) {
			result.add(mapper.toNotification(notification));
		}
		return result;
	}

	@Transactional
	public void markAllRead(HttpServletRequest request) {
		User user = authService.getCurrentUser(request);
		List<Notification> unread = notificationRepository.findByUserIdAndReadByUserFalse(user.getId());
		for (Notification notification : unread) {
			notification.setReadByUser(true);
		}
		notificationRepository.saveAll(unread);
	}
}
