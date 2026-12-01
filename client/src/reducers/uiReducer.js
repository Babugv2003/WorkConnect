import {CITY_SET, PROBLEM_SET, TOAST_HIDE, TOAST_SHOW} from '../constants/actionTypes';
import {getUiState} from '../states/uiState';

/**
 *
 * uiReducer
 * Toast messages, the selected city and the problem picked on the house.
 *
 */

export const uiReducer = (state = getUiState(), action) => {
	switch (action.type) {
		case TOAST_SHOW:
			return {...state, toasts: [...state.toasts, action.payload]};
		case TOAST_HIDE:
			return {...state, toasts: state.toasts.filter((toast) => toast.id !== action.payload)};
		case CITY_SET:
			return {...state, city: action.payload};
		case PROBLEM_SET:
			return {...state, problem: action.payload};
		default:
			return state;
	}
};

export default uiReducer;
