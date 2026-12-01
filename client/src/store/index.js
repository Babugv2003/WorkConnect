import {configureStore} from '@reduxjs/toolkit';

import {rootReducer} from '../reducers';

/**
 *
 * Redux store
 * configureStore adds redux-thunk (so actions can be async)
 * and Redux DevTools support automatically.
 *
 */

export const createAppStore = (preloadedState) => configureStore({
	reducer: rootReducer,
	preloadedState
});

export const store = createAppStore();

export default store;
