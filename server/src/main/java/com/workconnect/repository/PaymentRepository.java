package com.workconnect.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Payment;

/**
 *
 * PaymentRepository
 *
 */

public interface PaymentRepository extends JpaRepository<Payment, Long> {

	Optional<Payment> findByBookingId(Long bookingId);
}
