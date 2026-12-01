package com.workconnect.dto;

import java.util.List;

/**
 *
 * WorkerProfileRequest
 * Body of PUT /api/workers/me. Numbers may arrive as text ("7"); Spring converts them.
 *
 */

public record WorkerProfileRequest(
	List<String> categoryIds,
	Integer experienceYears,
	String city,
	String area,
	String pincode,
	Integer serviceRadiusKm,
	String priceType,
	Integer priceAmount,
	List<String> languages,
	String description,
	List<String> workingDays
) {
}
