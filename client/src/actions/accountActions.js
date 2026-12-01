import {AUTH_USER_UPDATED, SAVED_WORKERS_REQUEST, SAVED_WORKERS_SUCCESS} from '../constants/actionTypes';
import api from '../utils/api';
import {IMAGE_SIZES, resizeImage} from '../utils/image';
import {getSession, saveSession} from '../utils/storage';

import {showToastAction} from './uiActions';
import {fetchMyProfileAction} from './workerActions';

/**
 *
 * Account actions (any logged-in user)
 * Changing data returns true / false so the page knows if it worked.
 *
 */

// Put the new user into Redux AND the saved session (so it survives a refresh)
const userUpdated = (user) => (dispatch) => {
	const session = getSession();
	if (session) {
		saveSession({...session, user});
	}
	dispatch({type: AUTH_USER_UPDATED, payload: user});
};

// Runs an API call and shows a toast. The worker profile is refreshed because it shows the photo too.
const runAccountCall = (apiCall, successMessage) => async (dispatch, getState) => {
	try {
		const user = await apiCall();
		dispatch(userUpdated(user));
		if (successMessage) {
			dispatch(showToastAction(successMessage));
		}
		if (getState().auth.user?.role === 'worker') {
			dispatch(fetchMyProfileAction());
		}
		return true;
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

export const updateMyAccountAction = (details) => runAccountCall(() => api.updateMyAccount(details), 'Account details saved');

export const uploadAvatarAction = (file) => runAccountCall(async () => {
	const dataUrl = await resizeImage(file, {maxSize: IMAGE_SIZES.AVATAR, square: true, quality: 0.8});
	return api.uploadMyAvatar(dataUrl);
}, 'Profile photo updated');

export const removeAvatarAction = () => runAccountCall(() => api.removeMyAvatar(), 'Profile photo removed');

export const changePasswordAction = (passwords) => async (dispatch) => {
	try {
		await api.changePassword(passwords);
		dispatch(showToastAction('Password changed'));
		return true;
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

// ---------- Saved workers ----------

export const fetchSavedWorkersAction = () => async (dispatch) => {
	dispatch({type: SAVED_WORKERS_REQUEST});
	try {
		const workers = await api.getSavedWorkers();
		dispatch({type: SAVED_WORKERS_SUCCESS, payload: workers});
	} catch (error) {
		dispatch({type: SAVED_WORKERS_SUCCESS, payload: []});
	}
};

export const toggleSavedWorkerAction = (worker) => async (dispatch, getState) => {
	const wasSaved = (getState().auth.user?.savedWorkerIds || []).includes(worker.id);
	try {
		const user = await api.toggleSavedWorker(worker.id);
		dispatch(userUpdated(user));
		dispatch(showToastAction(wasSaved ? `Removed ${worker.name} from saved` : `Saved ${worker.name}`));
		// Keep the Saved page list in sync
		if (wasSaved) {
			dispatch({type: SAVED_WORKERS_SUCCESS, payload: getState().workers.saved.filter((item) => item.id !== worker.id)});
		}
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
	}
};
