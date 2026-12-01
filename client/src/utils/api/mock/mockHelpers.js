import {CONTACT_VISIBLE_STATUSES} from '../../../constants/bookingStatus';
import {MOCK_DELAY_MS} from '../../../constants/config';
import {getSession} from '../../storage';

import {createId, getDb, saveDb} from './mockDb';

/**
 *
 * Shared helpers for the mock API.
 * They pretend to be the server: wait a little, check who is logged in,
 * and shape the data the same way the real backend will.
 *
 */

// Simulates network time so loading spinners are visible
export const wait = (ms = MOCK_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

// Return copies, so the UI can never change the "database" by mistake
export const clone = (data) => JSON.parse(JSON.stringify(data));

export const fail = (message) => {
	throw new Error(message);
};

// Like a server reading the login token
export const getLoggedInUser = () => {
	const session = getSession();
	const user = session && getDb().users.find((item) => item.id === session.user?.id);
	if (!user) {
		fail('Please login to continue');
	}
	if (user.isBlocked) {
		fail('Your account is blocked. Contact support.');
	}
	return user;
};

export const requireRole = (role) => {
	const user = getLoggedInUser();
	if (user.role !== role) {
		fail('You are not allowed to do this');
	}
	return user;
};

// Never send the password to the UI
export const toPublicUser = ({password, ...user}) => user;

export const findCategories = (categoryIds) => getDb().categories.filter((category) => categoryIds.includes(category.id));

// Worker data as shown on cards and profile pages (phone hidden)
export const toWorkerView = (worker) => {
	const user = getDb().users.find((item) => item.id === worker.userId);
	return {
		...worker,
		name: user?.name || 'Unknown',
		avatarUrl: user?.avatarUrl || '',
		memberSince: user?.createdAt,
		categories: findCategories(worker.categoryIds)
	};
};

// Booking data as shown in booking lists.
// Phone numbers are added only after the worker accepts (privacy rule).
export const toBookingView = (booking) => {
	const db = getDb();
	const customer = db.users.find((user) => user.id === booking.customerId);
	const worker = db.workers.find((item) => item.id === booking.workerId);
	const workerUser = db.users.find((user) => user.id === worker?.userId);
	const category = db.categories.find((item) => item.id === booking.categoryId);
	const showContact = CONTACT_VISIBLE_STATUSES.includes(booking.status);

	return {
		...booking,
		customerName: customer?.name || 'Customer',
		customerAvatar: customer?.avatarUrl || '',
		customerPhone: showContact ? customer?.phone : '',
		workerName: workerUser?.name || 'Worker',
		workerAvatar: workerUser?.avatarUrl || '',
		photos: booking.photos || [],
		workerPhone: showContact ? workerUser?.phone : '',
		paymentStatus: booking.paymentStatus || 'unpaid',
		payment: (db.payments || []).find((item) => item.bookingId === booking.id) || null,
		categoryName: category?.name || 'Work',
		categorySlug: category?.slug || '',
		categoryIcon: category?.icon || '🛠️'
	};
};

export const addNotification = (userId, title, message, link = '') => {
	getDb().notifications.unshift({
		id: createId('n'),
		userId,
		title,
		message,
		link,
		isRead: false,
		createdAt: new Date().toISOString()
	});
};

// Save, and if the browser is out of space, undo the change and show a clear error
export const saveOrFail = (undo) => {
	if (!saveDb()) {
		undo();
		saveDb();
		fail('Not enough space in this browser to save more photos. Remove a few old photos and try again.');
	}
};

const MAX_IMAGE_CHARS = 2.5 * 1024 * 1024;

// Like a server checking an uploaded file
export const checkImageData = (dataUrl) => {
	if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
		fail('That file is not a photo');
	}
	if (dataUrl.length > MAX_IMAGE_CHARS) {
		fail('Photo is too large');
	}
};
