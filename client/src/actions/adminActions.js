import {ADMIN_FETCH_FAILURE, ADMIN_FETCH_REQUEST, ADMIN_FETCH_SUCCESS, ADMIN_USER_UPDATED, ADMIN_WORKER_UPDATED} from '../constants/actionTypes';
import api from '../utils/api';

import {showToastAction} from './uiActions';

/**
 *
 * Admin actions
 *
 */

export const fetchAdminDashboardAction = () => async (dispatch) => {
	dispatch({type: ADMIN_FETCH_REQUEST});
	try {
		const data = await api.getAdminDashboard();
		dispatch({type: ADMIN_FETCH_SUCCESS, payload: data});
	} catch (error) {
		dispatch({type: ADMIN_FETCH_FAILURE, payload: error.message});
	}
};

export const verifyWorkerAction = (workerId, approve, reason = '') => async (dispatch) => {
	try {
		const worker = await api.verifyWorker(workerId, {approve, reason});
		dispatch({type: ADMIN_WORKER_UPDATED, payload: worker});
		dispatch(showToastAction(approve ? `${worker.name} is verified` : `${worker.name} was rejected`));
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
	}
};

export const setUserBlockedAction = (userId, isBlocked) => async (dispatch) => {
	try {
		const user = await api.setUserBlocked(userId, isBlocked);
		dispatch({type: ADMIN_USER_UPDATED, payload: user});
		dispatch(showToastAction(isBlocked ? `${user.name} is blocked` : `${user.name} is unblocked`));
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
	}
};
