package com.workconnect.entity;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 *
 * BookingStatus
 *
 * PENDING -> ACCEPTED -> IN_PROGRESS -> COMPLETED
 *    |          |            |
 *    +-> REJECTED            |
 *    +----------+------------+-> CANCELLED
 *
 * canChange() answers: "may this role move a booking from this status to that one?"
 *
 */

public enum BookingStatus {
	PENDING,
	ACCEPTED,
	REJECTED,
	IN_PROGRESS,
	COMPLETED,
	CANCELLED;

	// from status -> (to status -> roles that are allowed)
	private static final Map<BookingStatus, Map<BookingStatus, Set<Role>>> RULES = new EnumMap<>(BookingStatus.class);

	static {
		Map<BookingStatus, Set<Role>> fromPending = new EnumMap<>(BookingStatus.class);
		fromPending.put(ACCEPTED, EnumSet.of(Role.WORKER));
		fromPending.put(REJECTED, EnumSet.of(Role.WORKER));
		fromPending.put(CANCELLED, EnumSet.of(Role.CUSTOMER, Role.ADMIN));
		RULES.put(PENDING, fromPending);

		Map<BookingStatus, Set<Role>> fromAccepted = new EnumMap<>(BookingStatus.class);
		fromAccepted.put(IN_PROGRESS, EnumSet.of(Role.WORKER));
		fromAccepted.put(CANCELLED, EnumSet.of(Role.CUSTOMER, Role.WORKER, Role.ADMIN));
		RULES.put(ACCEPTED, fromAccepted);

		Map<BookingStatus, Set<Role>> fromInProgress = new EnumMap<>(BookingStatus.class);
		fromInProgress.put(COMPLETED, EnumSet.of(Role.WORKER));
		fromInProgress.put(CANCELLED, EnumSet.of(Role.ADMIN));
		RULES.put(IN_PROGRESS, fromInProgress);
	}

	public static boolean canChange(BookingStatus from, BookingStatus to, Role role) {
		Map<BookingStatus, Set<Role>> allowedMoves = RULES.get(from);
		if (allowedMoves == null) {
			return false;
		}
		Set<Role> allowedRoles = allowedMoves.get(to);
		return allowedRoles != null && allowedRoles.contains(role);
	}

	// Phone numbers are shared only after the worker accepts
	public boolean showsContactDetails() {
		return this == ACCEPTED || this == IN_PROGRESS || this == COMPLETED;
	}
}
