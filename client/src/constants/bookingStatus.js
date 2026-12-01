import {ROLES} from './roles';

/**
 *
 * Booking status flow
 *
 * PENDING -> ACCEPTED -> IN_PROGRESS -> COMPLETED
 *    |          |            |
 *    +-> REJECTED            |
 *    +----------+------------+-> CANCELLED
 *
 */

export const BOOKING_STATUS = Object.freeze({
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	IN_PROGRESS: 'in_progress',
	COMPLETED: 'completed',
	CANCELLED: 'cancelled'
});

export const BOOKING_STATUS_LABELS = Object.freeze({
	[BOOKING_STATUS.PENDING]: 'Pending',
	[BOOKING_STATUS.ACCEPTED]: 'Accepted',
	[BOOKING_STATUS.REJECTED]: 'Rejected',
	[BOOKING_STATUS.IN_PROGRESS]: 'In Progress',
	[BOOKING_STATUS.COMPLETED]: 'Completed',
	[BOOKING_STATUS.CANCELLED]: 'Cancelled'
});

// Which role can move a booking from one status to another
const STATUS_TRANSITIONS = Object.freeze({
	[BOOKING_STATUS.PENDING]: {
		[BOOKING_STATUS.ACCEPTED]: [ROLES.WORKER],
		[BOOKING_STATUS.REJECTED]: [ROLES.WORKER],
		[BOOKING_STATUS.CANCELLED]: [ROLES.CUSTOMER, ROLES.ADMIN]
	},
	[BOOKING_STATUS.ACCEPTED]: {
		[BOOKING_STATUS.IN_PROGRESS]: [ROLES.WORKER],
		[BOOKING_STATUS.CANCELLED]: [ROLES.CUSTOMER, ROLES.WORKER, ROLES.ADMIN]
	},
	[BOOKING_STATUS.IN_PROGRESS]: {
		[BOOKING_STATUS.COMPLETED]: [ROLES.WORKER],
		[BOOKING_STATUS.CANCELLED]: [ROLES.ADMIN]
	}
});

export const canChangeStatus = (from, to, role) => {
	const allowedRoles = STATUS_TRANSITIONS[from]?.[to] || [];
	return allowedRoles.includes(role);
};

// Phone number is shared only after the worker accepts
export const CONTACT_VISIBLE_STATUSES = [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS, BOOKING_STATUS.COMPLETED];

export const TIME_SLOTS = Object.freeze([
	{value: 'morning', label: 'Morning (8 AM - 12 PM)'},
	{value: 'afternoon', label: 'Afternoon (12 PM - 4 PM)'},
	{value: 'evening', label: 'Evening (4 PM - 8 PM)'}
]);

export default BOOKING_STATUS;
