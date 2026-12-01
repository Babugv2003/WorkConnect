package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;

/**
 *
 * PhotoRequest
 * A photo sent as a data URL: "data:image/jpeg;base64,...."
 *
 */

public record PhotoRequest(
	@NotBlank(message = "Photo is missing") String url,
	String title
) {
}
