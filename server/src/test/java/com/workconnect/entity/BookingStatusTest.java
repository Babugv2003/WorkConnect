package com.workconnect.entity;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/**
 *
 * BookingStatusTest
 * Checks the booking rules without starting the server or a database.
 * Run with:  mvnw test   (or the "Run Test" link above the class in VS Code)
 *
 */

class BookingStatusTest {

	@Test
	void workerCanAcceptPendingBooking() {
		assertTrue(BookingStatus.canChange(BookingStatus.PENDING, BookingStatus.ACCEPTED, Role.WORKER));
	}

	@Test
	void customerCannotAcceptOwnBooking() {
		assertFalse(BookingStatus.canChange(BookingStatus.PENDING, BookingStatus.ACCEPTED, Role.CUSTOMER));
	}

	@Test
	void customerCanCancelBeforeWorkStarts() {
		assertTrue(BookingStatus.canChange(BookingStatus.PENDING, BookingStatus.CANCELLED, Role.CUSTOMER));
		assertTrue(BookingStatus.canChange(BookingStatus.ACCEPTED, BookingStatus.CANCELLED, Role.CUSTOMER));
	}

	@Test
	void customerCannotCancelWorkInProgress() {
		assertFalse(BookingStatus.canChange(BookingStatus.IN_PROGRESS, BookingStatus.CANCELLED, Role.CUSTOMER));
	}

	@Test
	void completedBookingIsFinal() {
		for (BookingStatus next : BookingStatus.values()) {
			assertFalse(BookingStatus.canChange(BookingStatus.COMPLETED, next, Role.ADMIN));
		}
	}

	@Test
	void phoneNumbersHiddenUntilAccepted() {
		assertFalse(BookingStatus.PENDING.showsContactDetails());
		assertTrue(BookingStatus.ACCEPTED.showsContactDetails());
	}
}
