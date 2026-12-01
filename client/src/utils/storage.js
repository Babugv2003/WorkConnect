import {STORAGE_KEYS} from '../constants/config';

/**
 *
 * Small helpers around localStorage.
 * localStorage can throw (private mode, full storage), so every call is wrapped.
 *
 */

export const readJson = (key, fallback = null) => {
	try {
		const raw = window.localStorage.getItem(key);
		return raw ? JSON.parse(raw) : fallback;
	} catch (error) {
		return fallback;
	}
};

// Returns true if saved, false if the browser storage is full or blocked
export const writeJson = (key, value) => {
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch (error) {
		return false;
	}
};

export const removeKey = (key) => {
	try {
		window.localStorage.removeItem(key);
	} catch (error) {
		// Ignore
	}
};

export const getSession = () => readJson(STORAGE_KEYS.SESSION, null);

export const saveSession = (session) => writeJson(STORAGE_KEYS.SESSION, session);

export const clearSession = () => removeKey(STORAGE_KEYS.SESSION);
