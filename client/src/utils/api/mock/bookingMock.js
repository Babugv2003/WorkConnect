import {BOOKING_STATUS, BOOKING_STATUS_LABELS, canChangeStatus} from '../../../constants/bookingStatus';
import {ROLES} from '../../../constants/roles';
import {AVAILABILITY} from '../../../constants/workerOptions';
import {todayIso} from '../../format';

import {createId, getDb, saveDb} from './mockDb';
import {addNotification, checkImageData, clone, fail, getLoggedInUser, requireRole, saveOrFail, toBookingView, wait} from './mockHelpers';

/**
 *
 * Booking + Review API (mock)
 * Real server: POST /api/bookings, GET /api/bookings/me, GET /api/bookings/:id,
 *              PATCH /api/bookings/:id/status, PATCH /api/bookings/:id/schedule,
 *              POST /api/reviews, GET /api/public/recent-bookings
 *
 */

const newestFirst = (a, b) => b.createdAt.localeCompare(a.createdAt);

const MAX_BOOKING_PHOTOS = 3;

export const createBooking = async ({workerId, categoryId, description, scheduledDate, timeSlot, address, photos = []}) => {
	await wait();
	const customer = requireRole(ROLES.CUSTOMER);
	const db = getDb();
	const worker = db.workers.find((item) => item.id === workerId);

	if (!worker) {
		fail('Worker not found');
	}
	if (worker.availability !== AVAILABILITY.AVAILABLE) {
		fail('This worker is busy right now. Please try another worker.');
	}
	if (scheduledDate < todayIso()) {
		fail('Date cannot be in the past');
	}
	const alreadyOpen = db.bookings.some((item) => item.customerId === customer.id && item.workerId === workerId && item.status === BOOKING_STATUS.PENDING);
	if (alreadyOpen) {
		fail('You already have a pending request with this worker');
	}

	if (photos.length > MAX_BOOKING_PHOTOS) {
		fail(`You can attach up to ${MAX_BOOKING_PHOTOS} photos`);
	}
	photos.forEach((photo) => checkImageData(photo.url));

	const now = new Date().toISOString();
	const booking = {
		id: createId('b'),
		customerId: customer.id,
		workerId,
		categoryId: categoryId || worker.categoryIds[0],
		description: description.trim(),
		scheduledDate,
		timeSlot,
		address,
		amount: worker.priceAmount,
		status: BOOKING_STATUS.PENDING,
		statusHistory: [{status: BOOKING_STATUS.PENDING, at: now, note: ''}],
		paymentStatus: 'unpaid',
		cancelReason: '',
		isReviewed: false,
		photos: photos.map((photo) => ({id: createId('bp'), url: photo.url})),
		createdAt: now
	};
	db.bookings.push(booking);
	addNotification(worker.userId, 'New booking request', `${customer.name} sent you a booking request${photos.length ? ` with ${photos.length} photo${photos.length > 1 ? 's' : ''}` : ''}.`, '/worker/dashboard');
	saveOrFail(() => {
		db.bookings = db.bookings.filter((item) => item.id !== booking.id);
		db.notifications.shift();
	});

	return clone(toBookingView(booking));
};

export const getMyBookings = async () => {
	await wait();
	const user = getLoggedInUser();
	const db = getDb();
	let bookings = [];

	if (user.role === ROLES.CUSTOMER) {
		bookings = db.bookings.filter((item) => item.customerId === user.id);
	} else if (user.role === ROLES.WORKER) {
		const worker = db.workers.find((item) => item.userId === user.id);
		bookings = db.bookings.filter((item) => item.workerId === worker?.id);
	} else {
		bookings = db.bookings;
	}

	return clone(bookings.sort(newestFirst).map(toBookingView));
};

// Finds a booking the logged-in user is part of (customer, worker or admin)
const findMyBooking = (bookingId) => {
	const user = getLoggedInUser();
	const db = getDb();
	const booking = db.bookings.find((item) => item.id === bookingId);
	if (!booking) {
		fail('Booking not found');
	}
	const worker = db.workers.find((item) => item.id === booking.workerId);
	const isOwner = booking.customerId === user.id || worker?.userId === user.id || user.role === ROLES.ADMIN;
	if (!isOwner) {
		fail('This is not your booking');
	}
	return {user, booking, worker};
};

// Tell the other person what happened
const notifyOtherPerson = (user, booking, worker, title, action) => {
	const link = `/bookings/${booking.id}`;
	if (user.role === ROLES.WORKER) {
		addNotification(booking.customerId, title, `${user.name} ${action}`, link);
	} else {
		addNotification(worker.userId, title, `${user.name} ${action}`, link);
	}
};

export const getBooking = async (bookingId) => {
	await wait(300);
	const {booking} = findMyBooking(bookingId);
	return clone(toBookingView(booking));
};

// finalAmount is optional: the worker can change the bill when completing the job
export const updateBookingStatus = async (bookingId, status, note = '', finalAmount = null) => {
	await wait();
	const {user, booking, worker} = findMyBooking(bookingId);
	if (!canChangeStatus(booking.status, status, user.role)) {
		fail(`You cannot change this booking from ${BOOKING_STATUS_LABELS[booking.status]} to ${BOOKING_STATUS_LABELS[status]}`);
	}

	if (status === BOOKING_STATUS.COMPLETED && finalAmount !== null && finalAmount !== '') {
		const amount = Number(finalAmount);
		if (!Number.isFinite(amount) || amount < 0 || amount > 500000) {
			fail('Enter a valid final amount');
		}
		booking.amount = Math.round(amount);
	}

	booking.status = status;
	booking.statusHistory.push({status, at: new Date().toISOString(), note: (note || '').trim()});
	if (status === BOOKING_STATUS.CANCELLED) {
		booking.cancelReason = note;
	}
	if (status === BOOKING_STATUS.COMPLETED) {
		worker.completedJobs += 1;
	}

	const label = BOOKING_STATUS_LABELS[status];
	notifyOtherPerson(user, booking, worker, `Booking ${label.toLowerCase()}`, `marked ${user.role === ROLES.WORKER ? 'your booking' : 'a booking'} as ${label}.`);

	saveDb();
	return clone(toBookingView(booking));
};

// Move the visit to another day, allowed until the work starts
export const rescheduleBooking = async (bookingId, {scheduledDate, timeSlot}) => {
	await wait();
	const {user, booking, worker} = findMyBooking(bookingId);
	if (![BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED].includes(booking.status)) {
		fail('Only bookings that have not started can be rescheduled');
	}
	if (!scheduledDate || scheduledDate < todayIso()) {
		fail('Date cannot be in the past');
	}
	booking.scheduledDate = scheduledDate;
	booking.timeSlot = timeSlot;
	notifyOtherPerson(user, booking, worker, 'Visit rescheduled', `moved the visit to ${scheduledDate} (${timeSlot}).`);
	saveDb();
	return clone(toBookingView(booking));
};

export const addReview = async ({bookingId, rating, comment}) => {
	await wait();
	const customer = requireRole(ROLES.CUSTOMER);
	const db = getDb();
	const booking = db.bookings.find((item) => item.id === bookingId && item.customerId === customer.id);

	if (!booking) {
		fail('Booking not found');
	}
	if (booking.status !== BOOKING_STATUS.COMPLETED) {
		fail('You can review only after the job is completed');
	}
	if (booking.isReviewed) {
		fail('You already reviewed this job');
	}

	const worker = db.workers.find((item) => item.id === booking.workerId);
	db.reviews.push({
		id: createId('r'),
		bookingId,
		workerId: worker.id,
		customerId: customer.id,
		customerName: customer.name,
		rating,
		comment: (comment || '').trim(),
		createdAt: new Date().toISOString()
	});

	// New average = (old total + new rating) / (old count + 1)
	const total = worker.ratingAvg * worker.ratingCount + rating;
	worker.ratingCount += 1;
	worker.ratingAvg = Math.round((total / worker.ratingCount) * 10) / 10;
	booking.isReviewed = true;

	addNotification(worker.userId, `New ${rating}-star review`, `${customer.name} rated your work ${rating} stars.`, '/worker/dashboard');
	saveDb();

	return clone(toBookingView(booking));
};

// Public feed of the latest bookings for the Home page.
// Only first name + initial and the area are shared, never phone or full address.
export const getRecentActivity = async (limit = 8) => {
	await wait(300);
	const db = getDb();
	const items = [...db.bookings].sort(newestFirst).slice(0, limit).map((booking) => {
		const view = toBookingView(booking);
		const [firstName, lastName = ''] = view.customerName.split(' ');
		const category = db.categories.find((item) => item.id === booking.categoryId);
		return {
			id: booking.id,
			customer: `${firstName} ${lastName.charAt(0)}${lastName ? '.' : ''}`.trim(),
			categoryName: view.categoryName,
			categoryIcon: view.categoryIcon,
			categorySlug: category?.slug || '',
			area: booking.address.area || booking.address.city,
			city: booking.address.city,
			status: booking.status,
			createdAt: booking.createdAt
		};
	});
	return clone(items);
};
