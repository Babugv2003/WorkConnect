import {BOOKING_STATUS} from '../../../constants/bookingStatus';
import {ROLES} from '../../../constants/roles';

import {createId, getDb, saveDb} from './mockDb';
import {addNotification, clone, fail, requireRole, toBookingView, wait} from './mockHelpers';

/**
 *
 * Payment API (mock)
 * Real server: POST /api/payments
 *
 * Test mode only, no money moves. The card number never leaves the payment form:
 * we only send the last 4 digits and the brand.
 *
 */

const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z]{2,32}$/;

// WC + yyMMddHHmmss + 3 random digits, same format as the Java server
const createTransactionId = () => {
	const now = new Date();
	const pad = (value) => String(value).padStart(2, '0');
	const time = `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
	return `WC${time}${Math.floor(100 + Math.random() * 900)}`;
};

const getDetails = ({method, upiId, cardLast4, cardBrand}) => {
	if (method === 'upi') {
		if (!UPI_REGEX.test((upiId || '').trim())) {
			fail('Enter a valid UPI ID, like name@okaxis');
		}
		return `UPI ${upiId.trim()}`;
	}
	if (method === 'card') {
		if (!/^\d{4}$/.test(cardLast4 || '')) {
			fail('Card details are missing');
		}
		return `${cardBrand || 'Card'} ending ${cardLast4}`;
	}
	if (method === 'cash') {
		return 'Cash to worker';
	}
	return fail('Choose a payment method');
};

export const payBooking = async ({bookingId, method, upiId, cardLast4, cardBrand}) => {
	await wait(900);
	const customer = requireRole(ROLES.CUSTOMER);
	const db = getDb();
	const booking = db.bookings.find((item) => item.id === bookingId && item.customerId === customer.id);

	if (!booking) {
		fail('Booking not found');
	}
	if (booking.status !== BOOKING_STATUS.COMPLETED) {
		fail('You can pay once the worker marks the job as completed');
	}
	if (booking.paymentStatus === 'paid') {
		fail('This booking is already paid');
	}

	const details = getDetails({method, upiId, cardLast4, cardBrand});
	db.payments = db.payments || [];
	db.payments.push({
		id: createId('pay'),
		bookingId,
		customerId: customer.id,
		method,
		amount: booking.amount,
		transactionId: createTransactionId(),
		details,
		paidAt: new Date().toISOString()
	});
	booking.paymentStatus = 'paid';

	const worker = db.workers.find((item) => item.id === booking.workerId);
	worker.totalEarnings += booking.amount;

	const howPaid = method === 'cash' ? 'marked as paid in cash' : `paid by ${details}`;
	addNotification(worker.userId, 'Payment received', `${customer.name} ${howPaid}: Rs ${booking.amount}.`, `/bookings/${booking.id}`);
	saveDb();

	return clone(toBookingView(booking));
};
