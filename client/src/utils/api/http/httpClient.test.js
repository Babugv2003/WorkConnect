import {afterEach, describe, expect, it, vi} from 'vitest';

import {saveSession} from '../../storage';

import {request} from './httpClient';

/**
 *
 * Tests for the Java-server client, with fetch replaced by a fake.
 *
 */

const fakeResponse = (status, body) => ({ok: status < 400, status, text: () => Promise.resolve(body === undefined ? '' : JSON.stringify(body))});

describe('httpClient', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		window.localStorage.clear();
	});

	it('sends the token and JSON body, and builds the query', async () => {
		saveSession({token: 'abc', user: {id: '1'}});
		const fetchMock = vi.fn().mockResolvedValue(fakeResponse(200, {ok: true}));
		vi.stubGlobal('fetch', fetchMock);

		await request('POST', '/bookings', {body: {a: 1}, query: {city: 'Pune', q: '', availableOnly: false}});

		const [url, options] = fetchMock.mock.calls[0];
		expect(url).toBe('/api/bookings?city=Pune');
		expect(options.headers.Authorization).toBe('Bearer abc');
		expect(options.body).toBe('{"a":1}');
	});

	it('throws the server message on errors', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fakeResponse(400, {message: 'Date cannot be in the past'})));
		await expect(request('GET', '/x')).rejects.toThrow('Date cannot be in the past');
	});

	it('explains when the server is not running', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
		await expect(request('GET', '/x')).rejects.toThrow('Cannot reach the WorkConnect server');
	});
});
