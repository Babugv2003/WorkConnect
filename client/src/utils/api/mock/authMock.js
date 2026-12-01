import {ROLES} from '../../../constants/roles';
import {VERIFICATION_STATUS} from '../../../constants/workerOptions';

import {createId, getDb, saveDb} from './mockDb';
import {clone, fail, toPublicUser, wait} from './mockHelpers';

/**
 *
 * Auth API (mock)
 * Real server: POST /api/auth/login and POST /api/auth/register
 *
 */

const createToken = (userId) => `mock-token-${userId}`;

export const login = async ({phone, password}) => {
	await wait();
	const user = getDb().users.find((item) => item.phone === phone.trim());

	if (!user || user.password !== password) {
		fail('Wrong phone number or password');
	}
	if (user.isBlocked) {
		fail('Your account is blocked. Contact support.');
	}

	return clone({token: createToken(user.id), user: toPublicUser(user)});
};

export const register = async ({name, phone, password, role}) => {
	await wait();
	const db = getDb();

	if (db.users.some((item) => item.phone === phone.trim())) {
		fail('This phone number is already registered');
	}
	if (![ROLES.CUSTOMER, ROLES.WORKER].includes(role)) {
		fail('Choose customer or worker');
	}

	const user = {
		id: createId('u'),
		name: name.trim(),
		phone: phone.trim(),
		email: '',
		password,
		role,
		isBlocked: false,
		createdAt: new Date().toISOString()
	};
	db.users.push(user);

	// A new worker gets an empty profile. It is hidden from search until filled and approved.
	if (role === ROLES.WORKER) {
		db.workers.push({
			id: createId('w'),
			userId: user.id,
			categoryIds: [],
			experienceYears: 0,
			city: '',
			area: '',
			pincode: '',
			serviceRadiusKm: 10,
			priceType: 'day',
			priceAmount: 0,
			languages: [],
			description: '',
			portfolio: [],
			workingDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
			availability: 'available',
			verificationStatus: VERIFICATION_STATUS.PENDING,
			rejectionReason: '',
			ratingAvg: 0,
			ratingCount: 0,
			completedJobs: 0,
			totalEarnings: 0
		});
	}

	saveDb();
	return clone({token: createToken(user.id), user: toPublicUser(user)});
};
