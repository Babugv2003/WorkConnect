/**
 *
 * App configuration
 *
 * USE_MOCK_API
 *   true  -> data comes from src/utils/api/mock (saved in the browser, no server needed)
 *   false -> data comes from the Java server in /server
 * Set it in client/.env:  VITE_USE_MOCK=false
 *
 * API_BASE_URL
 *   '/api' works in development because vite.config.js forwards /api to http://localhost:8080
 *
 */

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK !== 'false';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const MOCK_DELAY_MS = 450;

export const STORAGE_KEYS = Object.freeze({
	SESSION: 'workconnect_session',
	MOCK_DB: 'workconnect_mock_db_v2',
	RECENTLY_VIEWED: 'workconnect_recently_viewed',
	CITY: 'workconnect_city'
});

export const TOAST_DURATION_MS = 3200;

// '' means all cities
export const DEFAULT_CITY = '';
