import {combineReducers} from '@reduxjs/toolkit';

import {adminReducer} from './adminReducer';
import {authReducer} from './authReducer';
import {bookingReducer} from './bookingReducer';
import {categoryReducer} from './categoryReducer';
import {notificationReducer} from './notificationReducer';
import {uiReducer} from './uiReducer';
import {workerReducer} from './workerReducer';

/**
 *
 * rootReducer
 * state.auth, state.categories, state.workers, state.bookings,
 * state.notifications, state.admin, state.ui
 *
 */

export const rootReducer = combineReducers({
	admin: adminReducer,
	auth: authReducer,
	bookings: bookingReducer,
	categories: categoryReducer,
	notifications: notificationReducer,
	ui: uiReducer,
	workers: workerReducer
});

export default rootReducer;
