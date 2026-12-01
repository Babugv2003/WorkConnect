import {request} from './httpClient';

/**
 *
 * Worker API (Java server)
 *
 */

export const searchWorkers = ({category = '', city = '', q = '', minRating = 0, maxPrice = 0, availableOnly = false, sort = 'rating'} = {}) => request('GET', '/workers', {
	query: {category, city, q, minRating, maxPrice, availableOnly, sort}
});

export const getWorkerDetails = (workerId) => request('GET', `/workers/${workerId}`);

export const getMyProfile = () => request('GET', '/workers/me');

export const updateMyProfile = (changes) => request('PUT', '/workers/me', {body: changes});

export const updateMyAvailability = (availability) => request('PATCH', '/workers/me/availability', {body: {availability}});

export const addPortfolioPhoto = ({url, title}) => request('POST', '/workers/me/portfolio', {body: {url, title}});

export const removePortfolioPhoto = (photoId) => request('DELETE', `/workers/me/portfolio/${photoId}`);

export const getRecentReviews = () => request('GET', '/public/recent-reviews');
