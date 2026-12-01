/**
 *
 * Options used in worker profile and search filters
 *
 */

export const CITIES = Object.freeze(['Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Mumbai', 'Delhi']);

export const PRICE_TYPES = Object.freeze([
	{value: 'hour', label: 'Per hour'},
	{value: 'day', label: 'Per day'},
	{value: 'job', label: 'Per job'}
]);

export const PRICE_TYPE_SHORT = Object.freeze({hour: '/hr', day: '/day', job: '/job'});

export const LANGUAGES = Object.freeze(['Hindi', 'English', 'Kannada', 'Telugu', 'Tamil', 'Marathi']);

export const WEEK_DAYS = Object.freeze([
	{value: 'mon', label: 'Mon'},
	{value: 'tue', label: 'Tue'},
	{value: 'wed', label: 'Wed'},
	{value: 'thu', label: 'Thu'},
	{value: 'fri', label: 'Fri'},
	{value: 'sat', label: 'Sat'},
	{value: 'sun', label: 'Sun'}
]);

export const AVAILABILITY = Object.freeze({
	AVAILABLE: 'available',
	BUSY: 'busy'
});

export const VERIFICATION_STATUS = Object.freeze({
	PENDING: 'pending',
	APPROVED: 'approved',
	REJECTED: 'rejected'
});

export const SORT_OPTIONS = Object.freeze([
	{value: 'rating', label: 'Top rated'},
	{value: 'priceLow', label: 'Price: low to high'},
	{value: 'priceHigh', label: 'Price: high to low'},
	{value: 'experience', label: 'Most experienced'}
]);
