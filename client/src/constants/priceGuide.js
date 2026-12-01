/**
 *
 * Price guide for the Home page
 * Typical prices for common small jobs in Indian cities (labour only, parts extra).
 * These are a guide for customers; the worker confirms the final price on the visit.
 *
 */

export const PRICE_GUIDE = Object.freeze([
	{job: 'Ceiling fan fitting', slug: 'electrician', q: 'fan', from: 200, to: 400},
	{job: 'Switch board replacement', slug: 'electrician', q: 'switch', from: 150, to: 350},
	{job: 'Tap leak repair', slug: 'plumber', q: 'tap leak', from: 150, to: 300},
	{job: 'Blocked drain cleaning', slug: 'plumber', q: 'drain', from: 300, to: 700},
	{job: 'Split AC service', slug: 'ac-repair', q: 'ac', from: 450, to: 700},
	{job: 'Wall crack filling (per wall)', slug: 'mason', q: 'crack', from: 600, to: 1500},
	{job: 'One room repaint', slug: 'painter', q: 'paint', from: 3500, to: 7000},
	{job: 'Door hinge or lock fixing', slug: 'carpenter', q: 'door', from: 200, to: 450},
	{job: 'Gate welding repair', slug: 'welder', q: 'gate', from: 500, to: 1200},
	{job: 'Bathroom deep cleaning', slug: 'cleaner', q: 'cleaning', from: 600, to: 1200}
]);

export default PRICE_GUIDE;
