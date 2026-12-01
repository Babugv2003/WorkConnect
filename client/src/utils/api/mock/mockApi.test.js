import {beforeEach, describe, expect, it} from 'vitest';

import {BOOKING_STATUS, canChangeStatus} from '../../../constants/bookingStatus';
import {daysFromTodayIso} from '../../format';
import {saveSession} from '../../storage';
import {validateBooking, validateLogin} from '../../validators';

import api, {resetMockData} from '../index';

/**
 *
 * Tests for the booking rules, validators and the mock API.
 * Run: npm test
 *
 */

const loginAs = async (phone, password) => {
	const session = await api.login({phone, password});
	saveSession(session);
	return session.user;
};

describe('booking status rules', () => {
	it('lets only the worker accept a pending booking', () => {
		expect(canChangeStatus(BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED, 'worker')).toBe(true);
		expect(canChangeStatus(BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED, 'customer')).toBe(false);
	});

	it('does not allow skipping steps', () => {
		expect(canChangeStatus(BOOKING_STATUS.PENDING, BOOKING_STATUS.COMPLETED, 'worker')).toBe(false);
	});
});

describe('validators', () => {
	it('rejects a wrong phone number', () => {
		expect(validateLogin({phone: '12345', password: 'x'}).phone).toBeDefined();
		expect(validateLogin({phone: '9876543210', password: 'x'})).toEqual({});
	});

	it('rejects a past booking date', () => {
		const errors = validateBooking({description: 'Fix the kitchen tap', scheduledDate: daysFromTodayIso(-1), timeSlot: 'morning', addressLine: '12 MG Road', city: 'Pune', pincode: '411001'});
		expect(errors.scheduledDate).toBe('Date cannot be in the past');
	});
});

describe('mock API', () => {
	beforeEach(() => {
		window.localStorage.clear();
		resetMockData();
	});

	it('logs in with a demo account and hides the password', async () => {
		const user = await loginAs('9111111111', 'demo123');
		expect(user.name).toBe('Priya Sharma');
		expect(user.password).toBeUndefined();
	});

	it('fails with a wrong password', async () => {
		await expect(api.login({phone: '9111111111', password: 'nope'})).rejects.toThrow('Wrong phone number or password');
	});

	it('finds only approved workers in search', async () => {
		const electricians = await api.searchWorkers({category: 'electrician'});
		expect(electricians.map((worker) => worker.id)).toEqual(['w1', 'w9']);
	});

	it('shares the phone number only after the worker accepts', async () => {
		await loginAs('9111111111', 'demo123');
		const booking = await api.createBooking({workerId: 'w3', description: 'Plaster one wall', scheduledDate: daysFromTodayIso(1), timeSlot: 'morning', address: {line: '1 Road', area: '', city: 'Hyderabad', pincode: '500001'}});
		expect(booking.workerPhone).toBe('');

		await loginAs('9800000003', 'worker123');
		const accepted = await api.updateBookingStatus(booking.id, BOOKING_STATUS.ACCEPTED);
		expect(accepted.workerPhone).toBe('9800000003');
	});
});

describe('payments and finishing a job (mock API)', () => {
	beforeEach(() => {
		window.localStorage.clear();
		resetMockData();
	});

	it('lets the worker set a final bill when completing', async () => {
		await loginAs('9800000001', 'worker123');
		const done = await api.updateBookingStatus('b4', BOOKING_STATUS.COMPLETED, 'Extra MCB needed', 950);
		expect(done.amount).toBe(950);
		expect(done.paymentStatus).toBe('unpaid');
		expect(done.statusHistory.at(-1).note).toBe('Extra MCB needed');
	});

	it('pays a completed booking once and adds to the worker earnings', async () => {
		await loginAs('9800000010', 'worker123');
		const before = await api.getMyProfile();

		await loginAs('9111111111', 'demo123');
		const paid = await api.payBooking({bookingId: 'b3', method: 'card', cardLast4: '1111', cardBrand: 'Visa'});
		expect(paid.paymentStatus).toBe('paid');
		expect(paid.payment.details).toBe('Visa ending 1111');
		expect(paid.payment.transactionId).toMatch(/^WC\d{15}$/);
		await expect(api.payBooking({bookingId: 'b3', method: 'cash'})).rejects.toThrow('already paid');

		await loginAs('9800000010', 'worker123');
		const after = await api.getMyProfile();
		expect(after.totalEarnings).toBe(before.totalEarnings + 1900);
	});

	it('does not take payment before the job is completed', async () => {
		await loginAs('9111111111', 'demo123');
		await expect(api.payBooking({bookingId: 'b2', method: 'upi', upiId: 'priya@okaxis'})).rejects.toThrow('completed');
	});

	it('rejects a badly written UPI ID', async () => {
		await loginAs('9111111111', 'demo123');
		await expect(api.payBooking({bookingId: 'b3', method: 'upi', upiId: 'priya'})).rejects.toThrow('UPI');
	});

	it('moves a visit only before work starts', async () => {
		await loginAs('9111111111', 'demo123');
		const moved = await api.rescheduleBooking('b2', {scheduledDate: daysFromTodayIso(6), timeSlot: 'evening'});
		expect(moved.timeSlot).toBe('evening');
		await expect(api.rescheduleBooking('b3', {scheduledDate: daysFromTodayIso(6), timeSlot: 'evening'})).rejects.toThrow('not started');
	});

	it('hides other people\'s bookings', async () => {
		await loginAs('9111111112', 'demo123');
		await expect(api.getBooking('b1')).rejects.toThrow('not your booking');
	});
});
