import {ROLES} from '../../../constants/roles';

import {createId, getDb, saveDb} from './mockDb';
import {clone, fail, requireRole, wait} from './mockHelpers';

/**
 *
 * Category API (mock)
 * Real server: GET / POST / DELETE /api/categories
 *
 */

const COLORS = ['#FFC233', '#5AA9FF', '#FF8A5B', '#B884FF', '#7BD389', '#5BD8D0', '#FF6B6B'];

const toSlug = (text) => text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const getCategories = async () => {
	await wait(250);
	return clone(getDb().categories);
};

export const addCategory = async ({name, icon}) => {
	await wait();
	requireRole(ROLES.ADMIN);
	const db = getDb();
	const cleanName = (name || '').trim();

	if (cleanName.length < 3) {
		fail('Category name must be at least 3 characters');
	}
	if (db.categories.some((category) => category.name.toLowerCase() === cleanName.toLowerCase())) {
		fail(`"${cleanName}" already exists`);
	}

	const category = {
		id: createId('c'),
		name: cleanName,
		slug: toSlug(cleanName),
		icon: icon || '🛠️',
		color: COLORS[db.categories.length % COLORS.length]
	};
	db.categories.push(category);
	saveDb();
	return clone(category);
};

export const deleteCategory = async (categoryId) => {
	await wait();
	requireRole(ROLES.ADMIN);
	const db = getDb();

	if (db.workers.some((worker) => worker.categoryIds.includes(categoryId))) {
		fail('Workers are using this category. Remove it from their profiles first.');
	}

	db.categories = db.categories.filter((category) => category.id !== categoryId);
	saveDb();
	return categoryId;
};
