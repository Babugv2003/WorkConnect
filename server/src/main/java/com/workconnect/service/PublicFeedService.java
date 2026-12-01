package com.workconnect.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.ActivityResponse;
import com.workconnect.dto.RecentReviewResponse;
import com.workconnect.entity.Booking;
import com.workconnect.entity.Category;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.Review;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.repository.BookingRepository;
import com.workconnect.repository.ReviewRepository;

/**
 *
 * PublicFeedService
 * Small lists for the Home page that anyone can see.
 * Only "first name + initial" and the area are shared, never phone numbers or full addresses.
 *
 */

@Service
public class PublicFeedService {

	private final BookingRepository bookingRepository;

	private final ReviewRepository reviewRepository;

	public PublicFeedService(BookingRepository bookingRepository, ReviewRepository reviewRepository) {
		this.bookingRepository = bookingRepository;
		this.reviewRepository = reviewRepository;
	}

	@Transactional(readOnly = true)
	public List<ActivityResponse> getRecentBookings() {
		List<ActivityResponse> result = new ArrayList<>();
		for (Booking booking : bookingRepository.findTop8ByOrderByCreatedAtDesc()) {
			Category category = booking.getCategory();
			String area = booking.getAddressArea() == null || booking.getAddressArea().isBlank() ? booking.getAddressCity() : booking.getAddressArea();
			result.add(new ActivityResponse(
				DtoMapper.idText(booking.getId()),
				shortName(booking.getCustomer().getName()),
				category.getName(),
				category.getIcon(),
				category.getSlug(),
				area,
				booking.getAddressCity(),
				EnumText.toText(booking.getStatus()),
				booking.getCreatedAt().toString()
			));
		}
		return result;
	}

	@Transactional(readOnly = true)
	public List<RecentReviewResponse> getRecentReviews() {
		List<RecentReviewResponse> result = new ArrayList<>();
		for (Review review : reviewRepository.findTop10ByCommentIsNotNullOrderByCreatedAtDesc()) {
			if (review.getComment().isBlank()) {
				continue;
			}
			WorkerProfile worker = review.getWorker();
			Category firstCategory = worker.getCategories().isEmpty() ? null : worker.getCategories().get(0);
			String avatar = review.getCustomer().getAvatarUrl();
			result.add(new RecentReviewResponse(
				DtoMapper.idText(review.getId()),
				review.getRating(),
				review.getComment(),
				review.getCreatedAt().toString(),
				shortName(review.getCustomer().getName()),
				avatar == null ? "" : avatar,
				DtoMapper.idText(worker.getId()),
				worker.getUser().getName(),
				firstCategory == null ? "" : firstCategory.getSlug(),
				firstCategory == null ? "" : firstCategory.getName(),
				worker.getCity() == null ? "" : worker.getCity()
			));
		}
		return result;
	}

	/**
	 * "Priya Sharma" -> "Priya S."
	 */
	private String shortName(String fullName) {
		String[] parts = fullName.trim().split("\\s+");
		if (parts.length == 1) {
			return parts[0];
		}
		return parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
	}
}
