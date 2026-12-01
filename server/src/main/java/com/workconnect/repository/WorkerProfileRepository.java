package com.workconnect.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Category;
import com.workconnect.entity.VerificationStatus;
import com.workconnect.entity.WorkerProfile;

/**
 *
 * WorkerProfileRepository
 *
 */

public interface WorkerProfileRepository extends JpaRepository<WorkerProfile, Long> {

	Optional<WorkerProfile> findByUserId(Long userId);

	List<WorkerProfile> findByVerificationStatus(VerificationStatus status);

	long countByVerificationStatus(VerificationStatus status);

	// Is any worker using this category? (we don't delete categories that are in use)
	boolean existsByCategoriesContaining(Category category);
}
