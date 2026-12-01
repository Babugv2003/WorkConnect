import {BOOKING_SUBMIT_DONE, BOOKING_SUBMIT_REQUEST, BOOKING_UPDATE_SUCCESS, BOOKINGS_FETCH_FAILURE, BOOKINGS_FETCH_REQUEST, BOOKINGS_FETCH_SUCCESS} from '../constants/actionTypes';
import {BOOKING_STATUS, BOOKING_STATUS_LABELS} from '../constants/bookingStatus';
import api from '../utils/api';

import {showToastAction} from './uiActions';
import {fetchMyProfileAction} from './workerActions';

/**
 *
 * Booking actions (customer + worker)
 * Actions that change data return true / false so the page knows if it worked.
 *
 */

export const fetchMyBookingsAction = () => async (dispatch) => {
	dispatch({type: BOOKINGS_FETCH_REQUEST});
	try {
		const bookings = await api.getMyBookings();
		dispatch({type: BOOKINGS_FETCH_SUCCESS, payload: bookings});
	} catch (error) {
		dispatch({type: BOOKINGS_FETCH_FAILURE, payload: error.message});
	}
};

export const createBookingAction = (details) => async (dispatch) => {
	dispatch({type: BOOKING_SUBMIT_REQUEST});
	try {
		const booking = await api.createBooking(details);
		dispatch({type: BOOKING_UPDATE_SUCCESS, payload: booking});
		dispatch(showToastAction(`Request sent to ${booking.workerName}`));
		return true;
	} catch (error) {
		dispatch({type: BOOKING_SUBMIT_DONE});
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

// One booking with its timeline and payment (booking details page). Returns the booking or null.
export const fetchBookingAction = (bookingId) => async (dispatch) => {
	try {
		const booking = await api.getBooking(bookingId);
		dispatch({type: BOOKING_UPDATE_SUCCESS, payload: booking});
		return booking;
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
		return null;
	}
};

// finalAmount: only when the worker completes the job and the bill changed
export const changeBookingStatusAction = (bookingId, status, note = '', finalAmount = null) => async (dispatch, getState) => {
	dispatch({type: BOOKING_SUBMIT_REQUEST});
	try {
		const booking = await api.updateBookingStatus(bookingId, status, note, finalAmount);
		dispatch({type: BOOKING_UPDATE_SUCCESS, payload: booking});
		dispatch(showToastAction(`Booking ${BOOKING_STATUS_LABELS[status].toLowerCase()}`));

		// Completed jobs change the worker's numbers, so refresh the profile
		if (status === BOOKING_STATUS.COMPLETED && getState().auth.user?.role === 'worker') {
			dispatch(fetchMyProfileAction());
		}
		return true;
	} catch (error) {
		dispatch({type: BOOKING_SUBMIT_DONE});
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

export const addReviewAction = (review) => async (dispatch) => {
	dispatch({type: BOOKING_SUBMIT_REQUEST});
	try {
		const booking = await api.addReview(review);
		dispatch({type: BOOKING_UPDATE_SUCCESS, payload: booking});
		dispatch(showToastAction('Thank you for your review!'));
		return true;
	} catch (error) {
		dispatch({type: BOOKING_SUBMIT_DONE});
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

export const rescheduleBookingAction = (bookingId, schedule) => async (dispatch) => {
	dispatch({type: BOOKING_SUBMIT_REQUEST});
	try {
		const booking = await api.rescheduleBooking(bookingId, schedule);
		dispatch({type: BOOKING_UPDATE_SUCCESS, payload: booking});
		dispatch(showToastAction('Visit moved. The other person was told.'));
		return true;
	} catch (error) {
		dispatch({type: BOOKING_SUBMIT_DONE});
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

// Returns the paid booking (with payment details for the receipt), or null
export const payBookingAction = (payment) => async (dispatch) => {
	dispatch({type: BOOKING_SUBMIT_REQUEST});
	try {
		const booking = await api.payBooking(payment);
		dispatch({type: BOOKING_UPDATE_SUCCESS, payload: booking});
		return booking;
	} catch (error) {
		dispatch({type: BOOKING_SUBMIT_DONE});
		dispatch(showToastAction(error.message, 'error'));
		return null;
	}
};
