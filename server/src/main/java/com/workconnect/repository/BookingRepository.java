package com.workconnect.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingStatus;
import com.workconnect.entity.Category;

/**
 *
 * BookingRepository
 *
 */

public interface BookingRepository extends JpaRepository<Booking, Long> {

	List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

	List<Booking> findByWorkerIdOrderByCreatedAtDesc(Long workerProfileId);

	List<Booking> findAllByOrderByCreatedAtDesc();

	List<Booking> findTop8ByOrderByCreatedAtDesc();

	boolean existsByCustomerIdAndWorkerIdAndStatus(Long customerId, Long workerProfileId, BookingStatus status);

	long countByStatus(BookingStatus status);

	long countByCategory(Category category);
}
