import {DEFAULT_CITY, STORAGE_KEYS} from '../constants/config';
import {readJson} from '../utils/storage';

/**
 *
 * Initial state for UI-only things
 * toasts  -> messages at the bottom of the screen
 * city    -> city picked in the header (remembered after refresh)
 * problem -> job picked on the house drawing, e.g. {categorySlug: 'plumber', text: 'Tap leaking'}
 *            (used to pre-fill the booking form)
 *
 */

export const getUiState = () => ({
	toasts: [],
	city: readJson(STORAGE_KEYS.CITY, DEFAULT_CITY),
	problem: null
});

export default getUiState;
