import {
	AUTH_LOGOUT,
	BOOKING_SUBMIT_DONE,
	BOOKING_SUBMIT_REQUEST,
	BOOKING_UPDATE_SUCCESS,
	BOOKINGS_FETCH_FAILURE,
	BOOKINGS_FETCH_REQUEST,
	BOOKINGS_FETCH_SUCCESS
} from '../constants/actionTypes';
import {bookingState} from '../states/bookingState';

/**
 *
 * bookingReducer
 * Bookings of the logged-in customer or worker.
 *
 */

// Replace the booking if it exists, otherwise add it at the top
const upsertBooking = (list, booking) => {
	const exists = list.some((item) => item.id === booking.id);
	return exists ? list.map((item) => (item.id === booking.id ? booking : item)) : [booking, ...list];
};

export const bookingReducer = (state = bookingState, action) => {
	switch (action.type) {
		case BOOKINGS_FETCH_REQUEST:
			return {...state, loading: true, error: ''};
		case BOOKINGS_FETCH_SUCCESS:
			return {...state, loading: false, list: action.payload};
		case BOOKINGS_FETCH_FAILURE:
			return {...state, loading: false, error: action.payload};

		case BOOKING_SUBMIT_REQUEST:
			return {...state, submitting: true};
		case BOOKING_SUBMIT_DONE:
			return {...state, submitting: false};
		case BOOKING_UPDATE_SUCCESS:
			return {...state, submitting: false, list: upsertBooking(state.list, action.payload)};

		case AUTH_LOGOUT:
			return bookingState;
		default:
			return state;
	}
};

export default bookingReducer;
