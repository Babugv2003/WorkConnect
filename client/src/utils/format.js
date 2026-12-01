import {PRICE_TYPE_SHORT} from '../constants/workerOptions';

/**
 *
 * Formatting helpers used by many components
 *
 */

const DAY_MS = 24 * 60 * 60 * 1000;

// '2026-11-29' -> Date at local midnight (avoids timezone shifts)
export const parseDate = (isoDate) => {
	const [year, month, day] = isoDate.split('-').map(Number);
	return new Date(year, month - 1, day);
};

// Date -> '2026-11-29'
export const toIsoDate = (date) => {
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${date.getFullYear()}-${month}-${day}`;
};

export const todayIso = () => toIsoDate(new Date());

export const daysFromTodayIso = (days) => toIsoDate(new Date(Date.now() + days * DAY_MS));

export const formatPrice = (amount, priceType) => `₹${Number(amount).toLocaleString('en-IN')}${PRICE_TYPE_SHORT[priceType] || ''}`;

export const formatAmount = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

// '2026-11-29' -> 'Sun, 29 Nov'
export const formatDate = (isoDate) => {
	if (!isoDate) {
		return '';
	}
	return parseDate(isoDate).toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric', month: 'short'});
};

// ISO timestamp -> '5 min ago', '3 h ago', '2 d ago'
export const formatTimeAgo = (timestamp) => {
	const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
	if (seconds < 60) {
		return 'just now';
	}
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) {
		return `${minutes} min ago`;
	}
	const hours = Math.floor(minutes / 60);
	if (hours < 24) {
		return `${hours} h ago`;
	}
	return `${Math.floor(hours / 24)} d ago`;
};

// 'Ravi Kumar' -> 'RK'
export const getInitials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');

export const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);
