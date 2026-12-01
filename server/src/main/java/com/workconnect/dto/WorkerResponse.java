package com.workconnect.dto;

import java.util.List;

/**
 *
 * WorkerResponse
 * A worker profile with the worker's name and categories.
 * reviews is filled only on the worker details page, otherwise it is null.
 *
 */

public record WorkerResponse(
	String id,
	String userId,
	String name,
	String avatarUrl,
	String memberSince,
	List<String> categoryIds,
	List<CategoryResponse> categories,
	int experienceYears,
	String city,
	String area,
	String pincode,
	int serviceRadiusKm,
	String priceType,
	int priceAmount,
	List<String> languages,
	String description,
	List<PortfolioPhotoResponse> portfolio,
	String availability,
	List<String> workingDays,
	String verificationStatus,
	String rejectionReason,
	double ratingAvg,
	int ratingCount,
	int completedJobs,
	long totalEarnings,
	List<ReviewResponse> reviews
) {
}
