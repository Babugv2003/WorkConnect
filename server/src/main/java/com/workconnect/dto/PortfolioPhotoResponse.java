package com.workconnect.dto;

/**
 *
 * PortfolioPhotoResponse
 * One "past work" photo.
 *
 */

public record PortfolioPhotoResponse(
	String id,
	String title,
	String url,
	String tone
) {
}
