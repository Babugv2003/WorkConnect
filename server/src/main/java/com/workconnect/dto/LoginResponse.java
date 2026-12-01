package com.workconnect.dto;

/**
 *
 * LoginResponse
 * Answer of login and register: the token to send with every request, and the user.
 *
 */

public record LoginResponse(
	String token,
	UserResponse user
) {
}
