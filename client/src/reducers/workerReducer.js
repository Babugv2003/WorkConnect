import {
	AUTH_LOGOUT,
	MY_PROFILE_FAILURE,
	MY_PROFILE_REQUEST,
	MY_PROFILE_SUCCESS,
	RECENT_ACTIVITY_SUCCESS,
	RECENT_REVIEWS_SUCCESS,
	SAVED_WORKERS_REQUEST,
	SAVED_WORKERS_SUCCESS,
	WORKER_DETAILS_FAILURE,
	WORKER_DETAILS_REQUEST,
	WORKER_DETAILS_SUCCESS,
	WORKERS_SEARCH_FAILURE,
	WORKERS_SEARCH_REQUEST,
	WORKERS_SEARCH_SUCCESS,
	WORKERS_TOP_REQUEST,
	WORKERS_TOP_SUCCESS
} from '../constants/actionTypes';
import {workerState} from '../states/workerState';

/**
 *
 * workerReducer
 * Search results, top workers, one worker's details and the logged-in worker's profile.
 *
 */

export const workerReducer = (state = workerState, action) => {
	switch (action.type) {
		case WORKERS_SEARCH_REQUEST:
			return {...state, searchLoading: true, searchError: ''};
		case WORKERS_SEARCH_SUCCESS:
			return {...state, searchLoading: false, searchResults: action.payload};
		case WORKERS_SEARCH_FAILURE:
			return {...state, searchLoading: false, searchError: action.payload};

		case WORKERS_TOP_REQUEST:
			return {...state, topLoading: true};
		case WORKERS_TOP_SUCCESS:
			return {...state, topLoading: false, topWorkers: action.payload};
		case RECENT_REVIEWS_SUCCESS:
			return {...state, recentReviews: action.payload};
		case RECENT_ACTIVITY_SUCCESS:
			return {...state, recentActivity: action.payload};
		case SAVED_WORKERS_REQUEST:
			return {...state, savedLoading: true};
		case SAVED_WORKERS_SUCCESS:
			return {...state, savedLoading: false, saved: action.payload};

		case WORKER_DETAILS_REQUEST:
			return {...state, detailsLoading: true, detailsError: '', details: null};
		case WORKER_DETAILS_SUCCESS:
			return {...state, detailsLoading: false, details: action.payload};
		case WORKER_DETAILS_FAILURE:
			return {...state, detailsLoading: false, detailsError: action.payload};

		case MY_PROFILE_REQUEST:
			return {...state, myProfileLoading: true};
		case MY_PROFILE_SUCCESS:
			return {...state, myProfileLoading: false, myProfile: action.payload};
		case MY_PROFILE_FAILURE:
			return {...state, myProfileLoading: false};

		case AUTH_LOGOUT:
			return {...state, myProfile: null, saved: []};
		default:
			return state;
	}
};

export default workerReducer;
