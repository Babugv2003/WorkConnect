import {describe, expect, it} from 'vitest';

import {formatCardNumber, formatExpiry, getCardBrand, isExpiryValid, isUpiIdValid, passesLuhn, validateCard} from './payment';

describe('payment helpers', () => {
	it('checks card numbers with Luhn', () => {
		expect(passesLuhn('4111 1111 1111 1111')).toBe(true);
		expect(passesLuhn('4111 1111 1111 1112')).toBe(false);
		expect(passesLuhn('1234')).toBe(false);
	});

	it('finds the card brand', () => {
		expect(getCardBrand('4111')).toBe('Visa');
		expect(getCardBrand('5555 5555')).toBe('Mastercard');
		expect(getCardBrand('6070')).toBe('RuPay');
		expect(getCardBrand('3782')).toBe('Amex');
	});

	it('formats while typing', () => {
		expect(formatCardNumber('41111111abc11111111')).toBe('4111 1111 1111 1111');
		expect(formatExpiry('1228')).toBe('12/28');
	});

	it('checks expiry and UPI', () => {
		const today = new Date(2026, 11, 1);
		expect(isExpiryValid('12/26', today)).toBe(true);
		expect(isExpiryValid('11/26', today)).toBe(false);
		expect(isExpiryValid('13/30', today)).toBe(false);
		expect(isUpiIdValid('ravi.k@okaxis')).toBe(true);
		expect(isUpiIdValid('ravi@')).toBe(false);
	});

	it('returns errors for a bad card form', () => {
		expect(validateCard({number: '4111 1111 1111 1111', expiry: '12/40', cvv: '123', name: 'Priya Sharma'})).toEqual({});
		expect(Object.keys(validateCard({number: '1', expiry: '', cvv: '', name: ''}))).toEqual(['number', 'expiry', 'cvv', 'name']);
	});
});
