/**
 *
 * User roles
 *
 */

export const ROLES = Object.freeze({
	CUSTOMER: 'customer',
	WORKER: 'worker',
	ADMIN: 'admin'
});

export const ROLE_LABELS = Object.freeze({
	[ROLES.CUSTOMER]: 'Customer',
	[ROLES.WORKER]: 'Worker',
	[ROLES.ADMIN]: 'Admin'
});

export default ROLES;
