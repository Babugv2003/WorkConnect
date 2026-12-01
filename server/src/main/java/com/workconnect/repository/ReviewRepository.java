package com.workconnect.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Review;

/**
 *
 * ReviewRepository
 *
 */

public interface ReviewRepository extends JpaRepository<Review, Long> {

	List<Review> findByWorkerIdOrderByCreatedAtDesc(Long workerProfileId);

	List<Review> findTop10ByCommentIsNotNullOrderByCreatedAtDesc();
}
