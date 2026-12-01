import {CITY_SET, PROBLEM_SET, TOAST_HIDE, TOAST_SHOW} from '../constants/actionTypes';
import {STORAGE_KEYS, TOAST_DURATION_MS} from '../constants/config';
import {writeJson} from '../utils/storage';

/**
 *
 * UI actions
 * dispatch(showToastAction('Saved!'))            -> green toast
 * dispatch(showToastAction('Failed', 'error'))   -> red toast
 * dispatch(setCityAction('Pune'))                -> change the selected city
 * dispatch(setProblemAction({categorySlug, text})) -> remember the job picked on the house
 *
 */

let toastCounter = 0;

export const hideToastAction = (id) => ({type: TOAST_HIDE, payload: id});

export const showToastAction = (message, type = 'success') => (dispatch) => {
	toastCounter += 1;
	const id = toastCounter;
	dispatch({type: TOAST_SHOW, payload: {id, message, type}});
	setTimeout(() => dispatch(hideToastAction(id)), TOAST_DURATION_MS);
};

export const setCityAction = (city) => (dispatch) => {
	writeJson(STORAGE_KEYS.CITY, city);
	dispatch({type: CITY_SET, payload: city});
};

export const setProblemAction = (problem) => ({type: PROBLEM_SET, payload: problem});
