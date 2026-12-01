import {CATEGORIES_FETCH_FAILURE, CATEGORIES_FETCH_REQUEST, CATEGORIES_FETCH_SUCCESS, CATEGORY_ADD_SUCCESS, CATEGORY_DELETE_SUCCESS} from '../constants/actionTypes';
import {categoryState} from '../states/categoryState';

/**
 *
 * categoryReducer
 * List of work categories (Electrician, Plumber ...)
 *
 */

export const categoryReducer = (state = categoryState, action) => {
	switch (action.type) {
		case CATEGORIES_FETCH_REQUEST:
			return {...state, loading: true, error: ''};
		case CATEGORIES_FETCH_SUCCESS:
			return {...state, loading: false, loaded: true, list: action.payload};
		case CATEGORIES_FETCH_FAILURE:
			return {...state, loading: false, error: action.payload};
		case CATEGORY_ADD_SUCCESS:
			return {...state, list: [...state.list, action.payload]};
		case CATEGORY_DELETE_SUCCESS:
			return {...state, list: state.list.filter((category) => category.id !== action.payload)};
		default:
			return state;
	}
};

export default categoryReducer;
