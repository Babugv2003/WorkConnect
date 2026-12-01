/**
 *
 * All page paths in one place.
 * Use these instead of typing paths by hand.
 *
 */

export const ROUTES = Object.freeze({
	HOME: '/',
	SEARCH: '/search',
	WORKER_DETAILS: '/workers/:workerId',
	LOGIN: '/login',
	REGISTER: '/register',
	MY_BOOKINGS: '/my-bookings',
	BOOKING_DETAILS: '/bookings/:bookingId',
	HELP: '/help',
	NOTIFICATIONS: '/notifications',
	ACCOUNT: '/account',
	SAVED: '/saved',
	WORKER_DASHBOARD: '/worker/dashboard',
	WORKER_PROFILE: '/worker/profile',
	ADMIN: '/admin'
});

export const getWorkerDetailsPath = (workerId) => `/workers/${workerId}`;

export const getBookingDetailsPath = (bookingId) => `/bookings/${bookingId}`;

// getSearchPath({category: 'plumber', q: 'tap'}) -> '/search?category=plumber&q=tap'
export const getSearchPath = ({category = '', q = ''} = {}) => {
	const params = new URLSearchParams();
	if (category) {
		params.set('category', category);
	}
	if (q) {
		params.set('q', q);
	}
	const query = params.toString();
	return query ? `${ROUTES.SEARCH}?${query}` : ROUTES.SEARCH;
};

// Where each role lands after login
export const getHomePathForRole = (role) => {
	if (role === 'worker') {
		return ROUTES.WORKER_DASHBOARD;
	}
	if (role === 'admin') {
		return ROUTES.ADMIN;
	}
	return ROUTES.HOME;
};

export default ROUTES;
