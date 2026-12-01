package com.workconnect.exception;

import org.springframework.http.HttpStatus;

/**
 *
 * ApiException
 * Throw this from any service when something is not allowed or not found.
 * GlobalExceptionHandler turns it into a JSON answer like:
 *   { "message": "Worker not found" }   with status 404
 *
 * Usage:
 *   throw ApiException.notFound("Worker not found");
 *   throw ApiException.badRequest("Date cannot be in the past");
 *
 */

public class ApiException extends RuntimeException {

	private static final long serialVersionUID = 1L;

	private final HttpStatus status;

	public ApiException(HttpStatus status, String message) {
		super(message);
		this.status = status;
	}

	public HttpStatus getStatus() {
		return status;
	}

	public static ApiException badRequest(String message) {
		return new ApiException(HttpStatus.BAD_REQUEST, message);
	}

	public static ApiException unauthorized(String message) {
		return new ApiException(HttpStatus.UNAUTHORIZED, message);
	}

	public static ApiException forbidden(String message) {
		return new ApiException(HttpStatus.FORBIDDEN, message);
	}

	public static ApiException notFound(String message) {
		return new ApiException(HttpStatus.NOT_FOUND, message);
	}

	public static ApiException conflict(String message) {
		return new ApiException(HttpStatus.CONFLICT, message);
	}
}
