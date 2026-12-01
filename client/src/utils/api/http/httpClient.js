import {API_BASE_URL} from '../../../constants/config';
import {getSession} from '../../storage';

/**
 *
 * httpClient
 * One small wrapper around fetch, used by every file in this folder.
 * - adds "Authorization: Bearer <token>" when the user is logged in
 * - sends and reads JSON
 * - turns server errors into normal JS errors with the server's message,
 *   so the pages show the same messages as in mock mode
 *
 * Usage:
 *   const workers = await request('GET', '/workers', {query: {city: 'Pune'}});
 *   const booking = await request('POST', '/bookings', {body: details});
 *
 */

const SERVER_DOWN_MESSAGE = 'Cannot reach the WorkConnect server. Start the Java backend (port 8080) and try again.';

const buildUrl = (path, query) => {
	const url = `${API_BASE_URL}${path}`;
	if (!query) {
		return url;
	}
	const params = new URLSearchParams();
	Object.entries(query).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== '' && value !== false && value !== 0) {
			params.set(key, String(value));
		}
	});
	const text = params.toString();
	return text ? `${url}?${text}` : url;
};

export const request = async (method, path, {body, query} = {}) => {
	const headers = {Accept: 'application/json'};
	const token = getSession()?.token;
	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}
	if (body !== undefined) {
		headers['Content-Type'] = 'application/json';
	}

	let response;
	try {
		response = await fetch(buildUrl(path, query), {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch (networkError) {
		throw new Error(SERVER_DOWN_MESSAGE);
	}

	// The Vite proxy answers 502/504 when the Java server is not running
	if (response.status === 502 || response.status === 504) {
		throw new Error(SERVER_DOWN_MESSAGE);
	}

	const text = await response.text();
	let data = null;
	if (text) {
		try {
			data = JSON.parse(text);
		} catch (parseError) {
			data = text;
		}
	}

	if (!response.ok) {
		const message = data && data.message ? data.message : `Request failed (${response.status})`;
		throw new Error(message);
	}
	return data;
};

export default request;
