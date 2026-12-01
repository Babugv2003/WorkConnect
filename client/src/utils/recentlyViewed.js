import {STORAGE_KEYS} from '../constants/config';

import {readJson, writeJson} from './storage';

/**
 *
 * Recently viewed workers (kept in this browser only)
 * The worker page calls rememberWorker(worker); the Home page shows getRecentlyViewed().
 * We keep a small copy of the card data, newest first, at most 6.
 *
 */

const MAX_ITEMS = 6;

export const getRecentlyViewed = () => readJson(STORAGE_KEYS.RECENTLY_VIEWED, []);

export const rememberWorker = (worker) => {
	// Reviews are only needed on the profile page, so we don't store them
	const {reviews, ...cardData} = worker;
	const others = getRecentlyViewed().filter((item) => item.id !== worker.id);
	writeJson(STORAGE_KEYS.RECENTLY_VIEWED, [cardData, ...others].slice(0, MAX_ITEMS));
};

export const clearRecentlyViewed = () => writeJson(STORAGE_KEYS.RECENTLY_VIEWED, []);
