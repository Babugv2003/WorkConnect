import {ADMIN_FETCH_FAILURE, ADMIN_FETCH_REQUEST, ADMIN_FETCH_SUCCESS, ADMIN_USER_UPDATED, ADMIN_WORKER_UPDATED, AUTH_LOGOUT} from '../constants/actionTypes';
import {VERIFICATION_STATUS} from '../constants/workerOptions';
import {adminState} from '../states/adminState';

/**
 *
 * adminReducer
 * Data for the admin panel.
 *
 */

const replaceById = (list, item) => list.map((current) => (current.id === item.id ? item : current));

export const adminReducer = (state = adminState, action) => {
	switch (action.type) {
		case ADMIN_FETCH_REQUEST:
			return {...state, loading: true, error: ''};
		case ADMIN_FETCH_SUCCESS:
			return {...state, loading: false, ...action.payload};
		case ADMIN_FETCH_FAILURE:
			return {...state, loading: false, error: action.payload};

		case ADMIN_WORKER_UPDATED: {
			const workers = replaceById(state.workers, action.payload);
			const pendingVerifications = workers.filter((worker) => worker.verificationStatus === VERIFICATION_STATUS.PENDING).length;
			return {...state, workers, stats: state.stats && {...state.stats, pendingVerifications}};
		}
		case ADMIN_USER_UPDATED:
			return {...state, users: replaceById(state.users, action.payload)};

		case AUTH_LOGOUT:
			return adminState;
		default:
			return state;
	}
};

export default adminReducer;
