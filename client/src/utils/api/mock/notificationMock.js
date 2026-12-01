import {getDb, saveDb} from './mockDb';
import {clone, getLoggedInUser, wait} from './mockHelpers';

/**
 *
 * Notification API (mock)
 * Real server: GET /api/notifications and PATCH /api/notifications/read-all
 *
 */

export const getNotifications = async () => {
	await wait(250);
	const user = getLoggedInUser();
	const list = getDb().notifications.filter((item) => item.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	return clone(list);
};

export const markAllNotificationsRead = async () => {
	await wait(150);
	const user = getLoggedInUser();
	getDb().notifications.forEach((item) => {
		if (item.userId === user.id) {
			item.isRead = true;
		}
	});
	saveDb();
	return true;
};
