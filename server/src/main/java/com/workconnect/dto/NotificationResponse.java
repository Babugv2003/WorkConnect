package com.workconnect.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 *
 * NotificationResponse
 * An in-app notification.
 * (@JsonProperty keeps the "is" in the JSON name, e.g. "isRead": true)
 *
 */

public record NotificationResponse(
	String id,
	String title,
	String message,
	String link,
	@JsonProperty("isRead") boolean isRead,
	String createdAt
) {
}
