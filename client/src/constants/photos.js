/**
 *
 * Real photos for each trade.
 * All photos are free to use under the Pexels license (https://www.pexels.com/license/).
 * They are loaded from the Pexels CDN. For production, download them into
 * /public/images and change getPhotoUrl() below to point there.
 *
 * Each trade has:
 *   cover   -> used on category cards and the worker card header
 *   gallery -> used for "Past work" photos on the worker profile
 *
 */

const PEXELS_CDN = 'https://images.pexels.com/photos';

// getPhotoUrl(257736, 800) -> resized JPG from Pexels
export const getPhotoUrl = (id, width = 800) => `${PEXELS_CDN}/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

// For <img srcSet>: lets the browser pick the right size for the screen
export const getPhotoSrcSet = (id) => [400, 800, 1200].map((width) => `${getPhotoUrl(id, width)} ${width}w`).join(', ');

export const TRADE_PHOTOS = Object.freeze({
	electrician: {cover: 27928762, gallery: [257736, 20500461], alt: 'Electrician working on a circuit breaker panel'},
	plumber: {cover: 6419128, gallery: [16509869], alt: 'Plumber fitting pipes'},
	mason: {cover: 30580529, gallery: [30592258, 8990557], alt: 'Construction worker repairing a wall in Delhi'},
	carpenter: {cover: 18947396, gallery: [6790977, 28513061], alt: 'Carpenter working with wood in a workshop'},
	painter: {cover: 5493653, gallery: [6474471, 5691597], alt: 'Painter painting a wall with a roller'},
	welder: {cover: 15209789, gallery: [2760343, 26864250], alt: 'Welder at work with sparks'},
	'ac-repair': {cover: 5463582, gallery: [5463577], alt: 'Technician repairing an air conditioner'},
	cleaner: {cover: 4440541, gallery: [6196566, 6197106], alt: 'Cleaner mopping a living room floor'}
});

// Three photos for the Home page hero collage
export const HERO_PHOTOS = Object.freeze([
	{id: 30580529, alt: 'Mason repairing an interior wall in Delhi'},
	{id: 18947396, alt: 'Carpenter in his workshop'},
	{id: 6419128, alt: 'Plumber fitting a pipe'}
]);

export const JOIN_PHOTO = Object.freeze({id: 8990557, alt: 'Smiling construction worker on site'});

export const getTradePhoto = (slug) => TRADE_PHOTOS[slug] || null;

// A stable photo for one worker: same worker = same photo, but workers of the
// same trade get different photos so a row of cards does not look repeated
export const getWorkerPhoto = (worker) => {
	const photo = getTradePhoto(worker.categories[0]?.slug);
	if (!photo) {
		return null;
	}
	const choices = [photo.cover, ...photo.gallery];
	const seed = [...worker.id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
	return {id: choices[seed % choices.length], alt: photo.alt};
};
