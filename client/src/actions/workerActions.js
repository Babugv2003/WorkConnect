import {
	MY_PROFILE_FAILURE,
	MY_PROFILE_REQUEST,
	MY_PROFILE_SUCCESS,
	RECENT_ACTIVITY_SUCCESS,
	RECENT_REVIEWS_SUCCESS,
	WORKER_DETAILS_FAILURE,
	WORKER_DETAILS_REQUEST,
	WORKER_DETAILS_SUCCESS,
	WORKERS_SEARCH_FAILURE,
	WORKERS_SEARCH_REQUEST,
	WORKERS_SEARCH_SUCCESS,
	WORKERS_TOP_REQUEST,
	WORKERS_TOP_SUCCESS
} from '../constants/actionTypes';
import api from '../utils/api';
import {IMAGE_SIZES, resizeImage} from '../utils/image';

import {showToastAction} from './uiActions';

/**
 *
 * Worker actions
 *
 */

export const searchWorkersAction = (filters) => async (dispatch) => {
	dispatch({type: WORKERS_SEARCH_REQUEST});
	try {
		const workers = await api.searchWorkers(filters);
		dispatch({type: WORKERS_SEARCH_SUCCESS, payload: workers});
	} catch (error) {
		dispatch({type: WORKERS_SEARCH_FAILURE, payload: error.message});
	}
};

// Home page rows: best rated workers in the selected city
export const fetchTopWorkersAction = (city = '') => async (dispatch) => {
	dispatch({type: WORKERS_TOP_REQUEST});
	try {
		const workers = await api.searchWorkers({city, sort: 'rating'});
		dispatch({type: WORKERS_TOP_SUCCESS, payload: workers});
	} catch (error) {
		// Home page still works without this section
		dispatch({type: WORKERS_TOP_SUCCESS, payload: []});
	}
};

export const fetchWorkerDetailsAction = (workerId) => async (dispatch) => {
	dispatch({type: WORKER_DETAILS_REQUEST});
	try {
		const worker = await api.getWorkerDetails(workerId);
		dispatch({type: WORKER_DETAILS_SUCCESS, payload: worker});
	} catch (error) {
		dispatch({type: WORKER_DETAILS_FAILURE, payload: error.message});
	}
};

export const fetchMyProfileAction = () => async (dispatch) => {
	dispatch({type: MY_PROFILE_REQUEST});
	try {
		const profile = await api.getMyProfile();
		dispatch({type: MY_PROFILE_SUCCESS, payload: profile});
	} catch (error) {
		dispatch({type: MY_PROFILE_FAILURE});
		dispatch(showToastAction(error.message, 'error'));
	}
};

export const updateMyProfileAction = (changes) => async (dispatch) => {
	try {
		const profile = await api.updateMyProfile(changes);
		dispatch({type: MY_PROFILE_SUCCESS, payload: profile});
		dispatch(showToastAction('Profile saved'));
		return true;
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

export const updateMyAvailabilityAction = (availability) => async (dispatch) => {
	try {
		const profile = await api.updateMyAvailability(availability);
		dispatch({type: MY_PROFILE_SUCCESS, payload: profile});
		dispatch(showToastAction(availability === 'available' ? 'You are now available for work' : 'You are marked as busy'));
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
	}
};

export const fetchRecentActivityAction = () => async (dispatch) => {
	try {
		const items = await api.getRecentActivity();
		dispatch({type: RECENT_ACTIVITY_SUCCESS, payload: items});
	} catch (error) {
		// The feed is optional, the page works without it
	}
};

// Shrinks each photo, then uploads them one by one. Returns how many were added.
export const addPortfolioPhotosAction = (files, title = '') => async (dispatch) => {
	let added = 0;
	for (const file of files) {
		try {
			const url = await resizeImage(file, {maxSize: IMAGE_SIZES.PHOTO});
			const profile = await api.addPortfolioPhoto({url, title});
			dispatch({type: MY_PROFILE_SUCCESS, payload: profile});
			added += 1;
		} catch (error) {
			dispatch(showToastAction(error.message, 'error'));
			break;
		}
	}
	if (added > 0) {
		dispatch(showToastAction(added === 1 ? 'Photo added' : `${added} photos added`));
	}
	return added;
};

export const removePortfolioPhotoAction = (photoId) => async (dispatch) => {
	try {
		const profile = await api.removePortfolioPhoto(photoId);
		dispatch({type: MY_PROFILE_SUCCESS, payload: profile});
		dispatch(showToastAction('Photo removed'));
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
	}
};

export const fetchRecentReviewsAction = () => async (dispatch) => {
	try {
		const reviews = await api.getRecentReviews();
		dispatch({type: RECENT_REVIEWS_SUCCESS, payload: reviews});
	} catch (error) {
		// Optional section
	}
};
