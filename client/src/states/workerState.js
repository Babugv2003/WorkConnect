/**
 *
 * Initial state for workers
 * searchResults -> Search page
 * topWorkers    -> Home page
 * details       -> Worker details page
 * myProfile     -> Logged-in worker's own profile
 * recentActivity -> latest bookings feed on the Home page
 * recentReviews  -> latest reviews on the Home page
 * saved         -> workers the customer saved (heart button)
 *
 */

export const workerState = {
	searchResults: [],
	searchLoading: false,
	searchError: '',
	topWorkers: [],
	topLoading: false,
	details: null,
	detailsLoading: false,
	detailsError: '',
	myProfile: null,
	myProfileLoading: false,
	recentActivity: [],
	recentReviews: [],
	saved: [],
	savedLoading: false
};

export default workerState;
