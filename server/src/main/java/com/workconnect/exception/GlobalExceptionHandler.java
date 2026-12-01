package com.workconnect.exception;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 *
 * GlobalExceptionHandler
 * Catches errors from every controller and always answers with the same JSON shape:
 *   { "message": "..." }
 * The React app shows this message to the user.
 *
 */

@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	// Our own errors (not found, not allowed, ...)
	@ExceptionHandler(ApiException.class)
	public ResponseEntity<Map<String, String>> handleApiException(ApiException exception) {
		return ResponseEntity.status(exception.getStatus()).body(Map.of("message", exception.getMessage()));
	}

	// @Valid failed, e.g. @NotBlank on a request field: return the first message
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException exception) {
		String message = "Please check the form";
		FieldError firstError = exception.getBindingResult().getFieldError();
		if (firstError != null && firstError.getDefaultMessage() != null) {
			message = firstError.getDefaultMessage();
		}
		return ResponseEntity.badRequest().body(Map.of("message", message));
	}

	// Body is not valid JSON or has a wrong type
	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<Map<String, String>> handleBadJson(HttpMessageNotReadableException exception) {
		return ResponseEntity.badRequest().body(Map.of("message", "The request data is not valid"));
	}

	// Wrong type in the URL, e.g. /api/workers/abc instead of /api/workers/12
	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<Map<String, String>> handleWrongUrlValue(MethodArgumentTypeMismatchException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Not found"));
	}

	// A URL that does not exist
	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<Map<String, String>> handleUnknownUrl(NoResourceFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Not found"));
	}

	// Anything else: log it for the developer, show a simple message to the user
	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, String>> handleUnexpected(Exception exception) {
		LOG.error("Unexpected error", exception);
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "Something went wrong on the server. Please try again."));
	}
}
