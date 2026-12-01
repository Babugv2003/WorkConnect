import {request} from './httpClient';

/**
 *
 * Booking, review and payment API (Java server)
 *
 */

export const createBooking = (details) => request('POST', '/bookings', {body: details});

export const getMyBookings = () => request('GET', '/bookings/me');

export const getBooking = (bookingId) => request('GET', `/bookings/${bookingId}`);

export const updateBookingStatus = (bookingId, status, note = '', finalAmount = null) => request('PATCH', `/bookings/${bookingId}/status`, {
	body: {status, note, finalAmount: finalAmount === '' ? null : finalAmount}
});

export const rescheduleBooking = (bookingId, {scheduledDate, timeSlot}) => request('PATCH', `/bookings/${bookingId}/schedule`, {body: {scheduledDate, timeSlot}});

export const addReview = ({bookingId, rating, comment}) => request('POST', '/reviews', {body: {bookingId, rating, comment}});

export const payBooking = ({bookingId, method, upiId, cardLast4, cardBrand}) => request('POST', '/payments', {body: {bookingId, method, upiId, cardLast4, cardBrand}});

export const getRecentActivity = () => request('GET', '/public/recent-bookings');
