package com.workconnect.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 *
 * UserResponse
 * A user as the React app sees it (no password).
 * (@JsonProperty keeps the "is" in the JSON name, e.g. "isBlocked": true)
 *
 */

public record UserResponse(
	String id,
	String name,
	String phone,
	String email,
	String role,
	@JsonProperty("isBlocked") boolean isBlocked,
	String avatarUrl,
	String createdAt,
	List<String> savedWorkerIds
) {
}
