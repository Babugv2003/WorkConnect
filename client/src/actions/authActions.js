import {AUTH_CLEAR_ERROR, AUTH_FAILURE, AUTH_LOGOUT, AUTH_REQUEST, AUTH_SUCCESS} from '../constants/actionTypes';
import api from '../utils/api';
import {clearSession, saveSession} from '../utils/storage';

import {showToastAction} from './uiActions';

/**
 *
 * Auth actions
 * Each async action returns the logged-in user on success, or null on failure,
 * so the page can decide where to go next.
 *
 */

const authenticate = (apiCall, successMessage) => async (dispatch) => {
	dispatch({type: AUTH_REQUEST});
	try {
		const session = await apiCall();
		saveSession(session);
		dispatch({type: AUTH_SUCCESS, payload: session});
		dispatch(showToastAction(successMessage(session.user)));
		return session.user;
	} catch (error) {
		dispatch({type: AUTH_FAILURE, payload: error.message});
		return null;
	}
};

export const loginAction = (credentials) => authenticate(() => api.login(credentials), (user) => `Welcome back, ${user.name.split(' ')[0]}!`);

export const registerAction = (details) => authenticate(() => api.register(details), (user) => `Account created. Welcome, ${user.name.split(' ')[0]}!`);

export const logoutAction = () => (dispatch) => {
	clearSession();
	dispatch({type: AUTH_LOGOUT});
	dispatch(showToastAction('You are logged out'));
};

export const clearAuthErrorAction = () => ({type: AUTH_CLEAR_ERROR});
