import {AUTH_CLEAR_ERROR, AUTH_FAILURE, AUTH_LOGOUT, AUTH_REQUEST, AUTH_SUCCESS, AUTH_USER_UPDATED} from '../constants/actionTypes';
import {getAuthState} from '../states/authState';

/**
 *
 * authReducer
 * Holds the logged-in user and token.
 *
 */

export const authReducer = (state = getAuthState(), action) => {
	switch (action.type) {
		case AUTH_REQUEST:
			return {...state, loading: true, error: ''};
		case AUTH_SUCCESS:
			return {...state, loading: false, user: action.payload.user, token: action.payload.token};
		case AUTH_FAILURE:
			return {...state, loading: false, error: action.payload};
		case AUTH_USER_UPDATED:
			return {...state, user: action.payload};
		case AUTH_CLEAR_ERROR:
			return {...state, error: ''};
		case AUTH_LOGOUT:
			return {...state, user: null, token: null, error: ''};
		default:
			return state;
	}
};

export default authReducer;
