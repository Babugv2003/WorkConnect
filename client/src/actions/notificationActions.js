import {NOTIFICATIONS_FETCH_SUCCESS, NOTIFICATIONS_MARK_READ} from '../constants/actionTypes';
import api from '../utils/api';

/**
 *
 * Notification actions
 *
 */

export const fetchNotificationsAction = () => async (dispatch) => {
	try {
		const notifications = await api.getNotifications();
		dispatch({type: NOTIFICATIONS_FETCH_SUCCESS, payload: notifications});
	} catch (error) {
		// Not critical: the bell simply shows no count
	}
};

export const markNotificationsReadAction = () => async (dispatch) => {
	dispatch({type: NOTIFICATIONS_MARK_READ});
	try {
		await api.markAllNotificationsRead();
	} catch (error) {
		// Ignore
	}
};
