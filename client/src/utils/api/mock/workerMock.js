import {ROLES} from '../../../constants/roles';
import {AVAILABILITY, VERIFICATION_STATUS} from '../../../constants/workerOptions';

import {createId, getDb, saveDb} from './mockDb';
import {checkImageData, clone, fail, requireRole, saveOrFail, toWorkerView, wait} from './mockHelpers';

/**
 *
 * Worker API (mock)
 * Real server: GET /api/workers, GET /api/workers/:id, GET/PUT /api/workers/me
 *
 */

const SORTERS = {
	rating: (a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount,
	priceLow: (a, b) => a.priceAmount - b.priceAmount,
	priceHigh: (a, b) => b.priceAmount - a.priceAmount,
	experience: (a, b) => b.experienceYears - a.experienceYears
};

const isVisibleInSearch = (worker) => {
	const user = getDb().users.find((item) => item.id === worker.userId);
	return worker.verificationStatus === VERIFICATION_STATUS.APPROVED && user && !user.isBlocked;
};

// Everyday words people type, mapped to the trade that fixes it
const PROBLEM_WORDS = {
	electrician: ['fan', 'light', 'switch', 'wiring', 'wire', 'socket', 'mcb', 'inverter', 'power', 'electric'],
	plumber: ['tap', 'leak', 'leaking', 'drain', 'pipe', 'tank', 'water', 'geyser', 'toilet', 'sink'],
	mason: ['wall', 'crack', 'plaster', 'cement', 'brick', 'floor', 'flooring', 'tiles'],
	carpenter: ['wardrobe', 'door', 'furniture', 'wood', 'bed', 'cupboard', 'table'],
	painter: ['paint', 'painting', 'colour', 'color', 'damp', 'texture'],
	welder: ['gate', 'grill', 'shed', 'iron', 'weld', 'frame'],
	'ac-repair': ['ac', 'cooling', 'aircon', 'air'],
	cleaner: ['clean', 'cleaning', 'deep', 'sofa', 'carpet', 'kitchen']
};

const STOP_WORDS = new Set(['not', 'the', 'and', 'for', 'my', 'is', 'new', 'a', 'an', 'in', 'of', 'working', 'repair', 'service', 'fix']);

// Text search: a worker matches if ANY useful word matches their name, area,
// description, trade name, or the everyday words for their trade
const matchesText = (worker, text) => {
	if (!text) {
		return true;
	}
	const words = text.split(/\s+/).filter((word) => word && !STOP_WORDS.has(word));
	if (words.length === 0) {
		return true;
	}
	const view = toWorkerView(worker);
	const haystack = [view.name, view.area, view.city, view.description, ...view.categories.map((item) => item.name)].join(' ').toLowerCase();
	const tradeWords = view.categories.flatMap((item) => PROBLEM_WORDS[item.slug] || []);
	return words.some((word) => haystack.includes(word) || tradeWords.includes(word));
};

export const searchWorkers = async ({category = '', city = '', q = '', minRating = 0, maxPrice = 0, availableOnly = false, sort = 'rating'} = {}) => {
	await wait();
	const db = getDb();
	const selectedCategory = db.categories.find((item) => item.slug === category);
	const cityText = city.trim().toLowerCase();
	const searchText = q.trim().toLowerCase();

	const results = db.workers
		.filter(isVisibleInSearch)
		.filter((worker) => !selectedCategory || worker.categoryIds.includes(selectedCategory.id))
		.filter((worker) => !cityText || worker.city.toLowerCase().includes(cityText) || worker.area.toLowerCase().includes(cityText) || worker.pincode.startsWith(cityText))
		.filter((worker) => matchesText(worker, searchText))
		.filter((worker) => worker.ratingAvg >= Number(minRating))
		.filter((worker) => !Number(maxPrice) || worker.priceAmount <= Number(maxPrice))
		.filter((worker) => !availableOnly || worker.availability === AVAILABILITY.AVAILABLE)
		.sort(SORTERS[sort] || SORTERS.rating)
		.map(toWorkerView);

	return clone(results);
};

export const getWorkerDetails = async (workerId) => {
	await wait();
	const db = getDb();
	const worker = db.workers.find((item) => item.id === workerId);

	if (!worker || !isVisibleInSearch(worker)) {
		fail('Worker not found');
	}

	const reviews = db.reviews
		.filter((review) => review.workerId === workerId)
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
		.map((review) => ({...review, customerAvatar: db.users.find((user) => user.id === review.customerId)?.avatarUrl || ''}));
	return clone({...toWorkerView(worker), reviews});
};

export const getMyProfile = async () => {
	await wait(300);
	const user = requireRole(ROLES.WORKER);
	const worker = getDb().workers.find((item) => item.userId === user.id);
	if (!worker) {
		fail('Profile not found');
	}
	return clone(toWorkerView(worker));
};

const EDITABLE_FIELDS = ['categoryIds', 'experienceYears', 'city', 'area', 'pincode', 'serviceRadiusKm', 'priceType', 'priceAmount', 'languages', 'description', 'workingDays'];

export const updateMyProfile = async (changes) => {
	await wait();
	const user = requireRole(ROLES.WORKER);
	const worker = getDb().workers.find((item) => item.userId === user.id);

	EDITABLE_FIELDS.forEach((field) => {
		if (changes[field] !== undefined) {
			worker[field] = changes[field];
		}
	});
	worker.experienceYears = Number(worker.experienceYears);
	worker.priceAmount = Number(worker.priceAmount);
	worker.serviceRadiusKm = Number(worker.serviceRadiusKm);

	// A rejected worker who edits the profile goes back to the review queue
	if (worker.verificationStatus === VERIFICATION_STATUS.REJECTED) {
		worker.verificationStatus = VERIFICATION_STATUS.PENDING;
		worker.rejectionReason = '';
	}

	saveDb();
	return clone(toWorkerView(worker));
};

export const updateMyAvailability = async (availability) => {
	await wait(250);
	const user = requireRole(ROLES.WORKER);
	const worker = getDb().workers.find((item) => item.userId === user.id);
	worker.availability = availability;
	saveDb();
	return clone(toWorkerView(worker));
};

const MAX_PORTFOLIO = 12;

// Past work photos uploaded by the worker
export const addPortfolioPhoto = async ({url, title}) => {
	await wait();
	const user = requireRole(ROLES.WORKER);
	const worker = getDb().workers.find((item) => item.userId === user.id);
	checkImageData(url);
	if (worker.portfolio.length >= MAX_PORTFOLIO) {
		fail(`You can add up to ${MAX_PORTFOLIO} photos. Remove one first.`);
	}
	const photo = {id: createId('p'), url, title: (title || '').trim().slice(0, 60) || 'My work'};
	worker.portfolio.push(photo);
	saveOrFail(() => {
		worker.portfolio = worker.portfolio.filter((item) => item.id !== photo.id);
	});
	return clone(toWorkerView(worker));
};

export const removePortfolioPhoto = async (photoId) => {
	await wait(250);
	const user = requireRole(ROLES.WORKER);
	const worker = getDb().workers.find((item) => item.userId === user.id);
	worker.portfolio = worker.portfolio.filter((item) => item.id !== photoId);
	saveOrFail(() => {});
	return clone(toWorkerView(worker));
};

// Latest reviews on the platform for the Home page (first name + initial only)
export const getRecentReviews = async (limit = 10) => {
	await wait(350);
	const db = getDb();
	const items = [...db.reviews]
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
		.filter((review) => review.comment)
		.slice(0, limit)
		.map((review) => {
			const worker = db.workers.find((item) => item.id === review.workerId);
			const view = worker ? toWorkerView(worker) : null;
			const customer = db.users.find((user) => user.id === review.customerId);
			const [firstName, lastName = ''] = review.customerName.split(' ');
			return {
				id: review.id,
				rating: review.rating,
				comment: review.comment,
				createdAt: review.createdAt,
				customer: `${firstName} ${lastName.charAt(0)}${lastName ? '.' : ''}`.trim(),
				customerAvatar: customer?.avatarUrl || '',
				workerId: review.workerId,
				workerName: view?.name || 'Worker',
				categorySlug: view?.categories[0]?.slug || '',
				categoryName: view?.categories[0]?.name || '',
				city: view?.city || ''
			};
		});
	return clone(items);
};
