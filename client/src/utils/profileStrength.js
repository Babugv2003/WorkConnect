/**
 *
 * Profile strength for workers.
 * Each check is one thing customers look at before booking.
 *
 * Usage:
 *   const {percent, missing} = getProfileStrength(profileValues);
 *   // percent: 0-100, missing: [{key, label, anchor}]
 *
 * anchor = id of the form section to jump to.
 *
 */

const CHECKS = [
	{key: 'photo', label: 'Add a profile photo', anchor: 'section-photo', isDone: (p) => Boolean(p.avatarUrl)},
	{key: 'work', label: 'Choose your type of work', anchor: 'section-work', isDone: (p) => p.categoryIds.length > 0},
	{key: 'location', label: 'Add your city and pincode', anchor: 'section-location', isDone: (p) => Boolean(p.city && p.pincode)},
	{key: 'price', label: 'Set your price', anchor: 'section-price', isDone: (p) => Number(p.priceAmount) > 0},
	{key: 'about', label: 'Describe your work in 2 or more lines', anchor: 'section-about', isDone: (p) => (p.description || '').trim().length >= 60},
	{key: 'languages', label: 'Add the languages you speak', anchor: 'section-about', isDone: (p) => p.languages.length > 0},
	{key: 'portfolio', label: 'Upload 2 or more photos of your work', anchor: 'section-portfolio', isDone: (p) => p.portfolio.length >= 2}
];

export const getProfileStrength = (profile) => {
	const missing = CHECKS.filter((check) => !check.isDone(profile)).map(({key, label, anchor}) => ({key, label, anchor}));
	const percent = Math.round(((CHECKS.length - missing.length) / CHECKS.length) * 100);
	return {percent, missing};
};

export default getProfileStrength;
