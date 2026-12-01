/**
 *
 * Common problems for each type of work.
 * Shown in the category panel so customers can pick their problem in one tap.
 *
 * categorySlug must match a category slug from the API.
 * trade / tradePlural are used in sentences ("4 plumbers in Pune").
 * problems are the common jobs people ask for in that trade.
 *
 */

export const COMMON_PROBLEMS = Object.freeze([
	{
		id: 'fan',
		categorySlug: 'electrician',
		trade: 'electrician',
		tradePlural: 'electricians',
		question: 'Fan, lights or switches acting up?',
		problems: ['Fan or light not working', 'Switch board sparking', 'New wiring for a room']
	},
	{
		id: 'ac',
		categorySlug: 'ac-repair',
		trade: 'AC technician',
		tradePlural: 'AC technicians',
		question: 'AC not cooling the room?',
		problems: ['AC not cooling', 'Yearly AC service', 'Install or remove an AC']
	},
	{
		id: 'tap',
		categorySlug: 'plumber',
		trade: 'plumber',
		tradePlural: 'plumbers',
		question: 'Leaking tap or blocked drain?',
		problems: ['Tap leaking', 'Drain blocked', 'Water tank fitting']
	},
	{
		id: 'crack',
		categorySlug: 'mason',
		trade: 'mason',
		tradePlural: 'masons',
		question: 'Cracks, plaster or flooring work?',
		problems: ['Crack in the wall', 'Plastering a wall', 'New flooring']
	},
	{
		id: 'wardrobe',
		categorySlug: 'carpenter',
		trade: 'carpenter',
		tradePlural: 'carpenters',
		question: 'Doors, wardrobes or furniture?',
		problems: ['Door not closing', 'Make a new wardrobe', 'Repair furniture']
	},
	{
		id: 'paint',
		categorySlug: 'painter',
		trade: 'painter',
		tradePlural: 'painters',
		question: 'Walls need a fresh coat?',
		problems: ['Repaint a room', 'Damp patches on wall', 'Texture or design wall']
	},
	{
		id: 'gate',
		categorySlug: 'welder',
		trade: 'welder',
		tradePlural: 'welders',
		question: 'Gate, grill or shed work?',
		problems: ['Gate is broken', 'New window grill', 'Shed or frame work']
	},
	{
		id: 'floor',
		categorySlug: 'cleaner',
		trade: 'cleaner',
		tradePlural: 'cleaners',
		question: 'Home needs a deep clean?',
		problems: ['Full home deep clean', 'Kitchen cleaning', 'Sofa and carpet cleaning']
	}
]);

export default COMMON_PROBLEMS;
