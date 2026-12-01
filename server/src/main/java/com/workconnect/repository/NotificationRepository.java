package com.workconnect.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Notification;

/**
 *
 * NotificationRepository
 *
 */

public interface NotificationRepository extends JpaRepository<Notification, Long> {

	List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

	List<Notification> findByUserIdAndReadByUserFalse(Long userId);
}
