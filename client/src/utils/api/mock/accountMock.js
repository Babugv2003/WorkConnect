import {getDb} from './mockDb';
import {checkImageData, clone, fail, getLoggedInUser, saveOrFail, toPublicUser, toWorkerView, wait} from './mockHelpers';

/**
 *
 * Account API (mock) - for every logged-in user
 * Real server: PATCH /api/account, PUT/DELETE /api/account/avatar,
 *              PATCH /api/account/password, GET/POST /api/account/saved-workers
 *
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const updateMyAccount = async ({name, email}) => {
	await wait();
	const user = getLoggedInUser();
	const cleanName = (name || '').trim();
	const cleanEmail = (email || '').trim().toLowerCase();

	if (cleanName.length < 3) {
		fail('Name must be at least 3 characters');
	}
	if (cleanEmail && !EMAIL_REGEX.test(cleanEmail)) {
		fail('Enter a valid email');
	}
	if (cleanEmail && getDb().users.some((item) => item.id !== user.id && item.email === cleanEmail)) {
		fail('This email is used by another account');
	}

	const before = {name: user.name, email: user.email};
	user.name = cleanName;
	user.email = cleanEmail;
	saveOrFail(() => Object.assign(user, before));
	return clone(toPublicUser(user));
};

export const uploadMyAvatar = async (dataUrl) => {
	await wait();
	const user = getLoggedInUser();
	checkImageData(dataUrl);
	const before = user.avatarUrl;
	user.avatarUrl = dataUrl;
	saveOrFail(() => {
		user.avatarUrl = before;
	});
	return clone(toPublicUser(user));
};

export const removeMyAvatar = async () => {
	await wait(250);
	const user = getLoggedInUser();
	user.avatarUrl = '';
	saveOrFail(() => {});
	return clone(toPublicUser(user));
};

export const changePassword = async ({currentPassword, newPassword}) => {
	await wait();
	const user = getLoggedInUser();
	if (user.password !== currentPassword) {
		fail('Current password is wrong');
	}
	if (!newPassword || newPassword.length < 6) {
		fail('New password must be at least 6 characters');
	}
	if (newPassword === currentPassword) {
		fail('New password must be different from the current one');
	}
	user.password = newPassword;
	saveOrFail(() => {});
	return true;
};

export const getSavedWorkers = async () => {
	await wait();
	const user = getLoggedInUser();
	const ids = user.savedWorkerIds || [];
	// Keep the order the user saved them in, newest first
	const workers = ids.map((id) => getDb().workers.find((worker) => worker.id === id)).filter(Boolean).reverse();
	return clone(workers.map(toWorkerView));
};

// Saves the worker if not saved yet, otherwise removes it. Returns the updated user.
export const toggleSavedWorker = async (workerId) => {
	await wait(200);
	const user = getLoggedInUser();
	if (!getDb().workers.some((worker) => worker.id === workerId)) {
		fail('Worker not found');
	}
	const ids = user.savedWorkerIds || [];
	user.savedWorkerIds = ids.includes(workerId) ? ids.filter((id) => id !== workerId) : [...ids, workerId];
	saveOrFail(() => {
		user.savedWorkerIds = ids;
	});
	return clone(toPublicUser(user));
};
