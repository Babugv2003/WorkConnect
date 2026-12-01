import {STORAGE_KEYS} from '../../../constants/config';
import {readJson, writeJson} from '../../storage';

import {buildSeedData} from './mockData';

/**
 *
 * mockDb
 * Keeps the mock "database" in memory and saves it to localStorage,
 * so bookings you create are still there after a page refresh.
 *
 */

let database = null;

export const getDb = () => {
	if (!database) {
		database = readJson(STORAGE_KEYS.MOCK_DB, null) || buildSeedData();
	}
	return database;
};

// Returns false if the browser has no space left (photos take space)
export const saveDb = () => writeJson(STORAGE_KEYS.MOCK_DB, getDb());

// Start again with the original sample data
export const resetDb = () => {
	database = buildSeedData();
	saveDb();
};

export const createId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
