/**
 *
 * Payment helpers (card + UPI checks)
 * Everything here runs in the browser. The full card number is never sent anywhere:
 * the payment form keeps it only to check it, then sends the last 4 digits and the brand.
 *
 */

// Keep digits only: "4111 1111-1111" -> "411111111111"
export const onlyDigits = (text = '') => text.replace(/\D/g, '');

// "4111111111111111" -> "4111 1111 1111 1111"
export const formatCardNumber = (text) => onlyDigits(text).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

// "1228" -> "12/28"
export const formatExpiry = (text) => {
	const digits = onlyDigits(text).slice(0, 4);
	return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

export const getCardBrand = (cardNumber) => {
	const digits = onlyDigits(cardNumber);
	if (/^4/.test(digits)) {
		return 'Visa';
	}
	if (/^(5[1-5]|2[2-7])/.test(digits)) {
		return 'Mastercard';
	}
	if (/^3[47]/.test(digits)) {
		return 'Amex';
	}
	if (/^(60|65|81|82|508)/.test(digits)) {
		return 'RuPay';
	}
	return '';
};

/**
 * Luhn check: the standard checksum every real card number passes.
 * From the right, double every second digit (subtract 9 if it gets above 9),
 * add everything up, and the total must end with 0.
 */
export const passesLuhn = (cardNumber) => {
	const digits = onlyDigits(cardNumber);
	if (digits.length < 12 || digits.length > 19) {
		return false;
	}
	let total = 0;
	for (let index = 0; index < digits.length; index += 1) {
		let digit = Number(digits[digits.length - 1 - index]);
		if (index % 2 === 1) {
			digit *= 2;
			if (digit > 9) {
				digit -= 9;
			}
		}
		total += digit;
	}
	return total % 10 === 0;
};

// "12/28" is valid until the end of December 2028
export const isExpiryValid = (expiry, today = new Date()) => {
	const match = /^(\d{2})\/(\d{2})$/.exec(expiry || '');
	if (!match) {
		return false;
	}
	const month = Number(match[1]);
	const year = 2000 + Number(match[2]);
	if (month < 1 || month > 12) {
		return false;
	}
	const lastDayOfMonth = new Date(year, month, 0, 23, 59, 59);
	return lastDayOfMonth >= today;
};

export const isUpiIdValid = (upiId) => /^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z]{2,32}$/.test((upiId || '').trim());

// Returns {field: message} for the card form; empty object means OK
export const validateCard = ({number, expiry, cvv, name}) => {
	const errors = {};
	if (!passesLuhn(number)) {
		errors.number = 'This card number is not valid';
	}
	if (!isExpiryValid(expiry)) {
		errors.expiry = 'Use MM/YY, not in the past';
	}
	const cvvLength = getCardBrand(number) === 'Amex' ? 4 : 3;
	if (onlyDigits(cvv).length !== cvvLength) {
		errors.cvv = `${cvvLength} digits on the back`;
	}
	if ((name || '').trim().length < 3) {
		errors.name = 'Name as printed on the card';
	}
	return errors;
};
