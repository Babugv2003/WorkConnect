import {AUTH_LOGOUT, NOTIFICATIONS_FETCH_SUCCESS, NOTIFICATIONS_MARK_READ} from '../constants/actionTypes';
import {notificationState} from '../states/notificationState';

/**
 *
 * notificationReducer
 *
 */

export const notificationReducer = (state = notificationState, action) => {
	switch (action.type) {
		case NOTIFICATIONS_FETCH_SUCCESS:
			return {...state, list: action.payload};
		case NOTIFICATIONS_MARK_READ:
			return {...state, list: state.list.map((item) => ({...item, isRead: true}))};
		case AUTH_LOGOUT:
			return notificationState;
		default:
			return state;
	}
};

export default notificationReducer;
