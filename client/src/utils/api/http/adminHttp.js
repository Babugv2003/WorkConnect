import {request} from './httpClient';

/**
 *
 * Admin + notification API (Java server)
 *
 */

export const getAdminDashboard = () => request('GET', '/admin/dashboard');

export const verifyWorker = (workerId, {approve, reason = ''}) => request('PATCH', `/admin/workers/${workerId}/verification`, {body: {approve, reason}});

export const setUserBlocked = (userId, isBlocked) => request('PATCH', `/admin/users/${userId}/block`, {body: {blocked: isBlocked}});

export const getNotifications = () => request('GET', '/notifications');

export const markAllNotificationsRead = () => request('PATCH', '/notifications/read-all');
