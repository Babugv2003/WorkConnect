package com.workconnect.dto;

/**
 *
 * CategoryResponse
 * A type of work.
 *
 */

public record CategoryResponse(
	String id,
	String name,
	String slug,
	String icon,
	String color
) {
}
