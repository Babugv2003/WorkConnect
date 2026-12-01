import {getSession} from '../utils/storage';

/**
 *
 * Initial state for auth.
 * If the user logged in before, we read the saved session so they stay logged in after refresh.
 *
 */

export const getAuthState = () => {
	const session = getSession();
	return {
		user: session?.user || null,
		token: session?.token || null,
		loading: false,
		error: ''
	};
};

export default getAuthState;
