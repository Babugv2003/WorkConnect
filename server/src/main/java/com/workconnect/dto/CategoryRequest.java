package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 *
 * CategoryRequest
 * Body of POST /api/categories (admin)
 *
 */

public record CategoryRequest(
	@NotBlank(message = "Category name is required") @Size(min = 3, max = 40, message = "Category name must be 3 to 40 characters") String name,
	String icon
) {
}
