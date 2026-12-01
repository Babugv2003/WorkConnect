import {BOOKING_STATUS} from '../../../constants/bookingStatus';
import {ROLES} from '../../../constants/roles';
import {VERIFICATION_STATUS} from '../../../constants/workerOptions';

import {getDb, saveDb} from './mockDb';
import {addNotification, clone, fail, requireRole, toBookingView, toPublicUser, toWorkerView, wait} from './mockHelpers';

/**
 *
 * Admin API (mock)
 * Real server: GET /api/admin/dashboard, PATCH /api/admin/workers/:id/verification, PATCH /api/admin/users/:id/block
 *
 */

// Everything the admin page needs, in one call
export const getAdminDashboard = async () => {
	await wait();
	requireRole(ROLES.ADMIN);
	const db = getDb();

	const bookingsPerCategory = db.categories.map((category) => ({
		id: category.id,
		name: category.name,
		slug: category.slug,
		count: db.bookings.filter((booking) => booking.categoryId === category.id).length
	}));

	const stats = {
		totalWorkers: db.users.filter((user) => user.role === ROLES.WORKER).length,
		totalCustomers: db.users.filter((user) => user.role === ROLES.CUSTOMER).length,
		totalBookings: db.bookings.length,
		completedBookings: db.bookings.filter((booking) => booking.status === BOOKING_STATUS.COMPLETED).length,
		pendingVerifications: db.workers.filter((worker) => worker.verificationStatus === VERIFICATION_STATUS.PENDING).length,
		bookingsPerCategory
	};

	return clone({
		stats,
		workers: db.workers.map(toWorkerView),
		users: db.users.filter((user) => user.role !== ROLES.ADMIN).map(toPublicUser),
		bookings: [...db.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toBookingView)
	});
};

export const verifyWorker = async (workerId, {approve, reason = ''}) => {
	await wait();
	requireRole(ROLES.ADMIN);
	const worker = getDb().workers.find((item) => item.id === workerId);

	if (!worker) {
		fail('Worker not found');
	}
	if (approve && worker.categoryIds.length === 0) {
		fail('This worker has not filled the profile yet');
	}

	worker.verificationStatus = approve ? VERIFICATION_STATUS.APPROVED : VERIFICATION_STATUS.REJECTED;
	worker.rejectionReason = approve ? '' : reason || 'Profile details are not clear';

	addNotification(
		worker.userId,
		approve ? 'Profile verified' : 'Profile needs changes',
		approve ? 'Customers can now find you in search.' : `Reason: ${worker.rejectionReason}. Update your profile and it will be checked again.`,
		'/worker/profile'
	);
	saveDb();
	return clone(toWorkerView(worker));
};

export const setUserBlocked = async (userId, isBlocked) => {
	await wait();
	requireRole(ROLES.ADMIN);
	const user = getDb().users.find((item) => item.id === userId);

	if (!user || user.role === ROLES.ADMIN) {
		fail('User not found');
	}

	user.isBlocked = isBlocked;
	saveDb();
	return clone(toPublicUser(user));
};
