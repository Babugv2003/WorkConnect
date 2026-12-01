import {CATEGORIES_FETCH_FAILURE, CATEGORIES_FETCH_REQUEST, CATEGORIES_FETCH_SUCCESS, CATEGORY_ADD_SUCCESS, CATEGORY_DELETE_SUCCESS} from '../constants/actionTypes';
import api from '../utils/api';

import {showToastAction} from './uiActions';

/**
 *
 * Category actions
 *
 */

export const fetchCategoriesAction = () => async (dispatch, getState) => {
	// Categories rarely change, so load them only once
	if (getState().categories.loaded) {
		return;
	}
	dispatch({type: CATEGORIES_FETCH_REQUEST});
	try {
		const categories = await api.getCategories();
		dispatch({type: CATEGORIES_FETCH_SUCCESS, payload: categories});
	} catch (error) {
		dispatch({type: CATEGORIES_FETCH_FAILURE, payload: error.message});
	}
};

export const addCategoryAction = (category) => async (dispatch) => {
	try {
		const saved = await api.addCategory(category);
		dispatch({type: CATEGORY_ADD_SUCCESS, payload: saved});
		dispatch(showToastAction(`"${saved.name}" added`));
		return true;
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
		return false;
	}
};

export const deleteCategoryAction = (categoryId) => async (dispatch) => {
	try {
		await api.deleteCategory(categoryId);
		dispatch({type: CATEGORY_DELETE_SUCCESS, payload: categoryId});
		dispatch(showToastAction('Category removed'));
	} catch (error) {
		dispatch(showToastAction(error.message, 'error'));
	}
};
