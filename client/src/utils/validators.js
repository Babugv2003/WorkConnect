import {todayIso} from './format';

/**
 *
 * Form validation
 * Every validateX function returns an object: {fieldName: 'error message'}
 * An empty object {} means the form is valid.
 *
 */

const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

export const isValidPhone = (phone = '') => PHONE_REGEX.test(phone.trim());

export const isValidPincode = (pincode = '') => PINCODE_REGEX.test(pincode.trim());

export const hasErrors = (errors) => Object.keys(errors).length > 0;

export const validateLogin = ({phone, password}) => {
	const errors = {};
	if (!isValidPhone(phone)) {
		errors.phone = 'Enter a valid 10-digit mobile number';
	}
	if (!password) {
		errors.password = 'Password is required';
	}
	return errors;
};

export const validateRegister = ({name, phone, password, confirmPassword}) => {
	const errors = validateLogin({phone, password});
	if (!name || name.trim().length < 3) {
		errors.name = 'Name must be at least 3 characters';
	}
	if (password && password.length < 6) {
		errors.password = 'Password must be at least 6 characters';
	}
	if (password !== confirmPassword) {
		errors.confirmPassword = 'Passwords do not match';
	}
	return errors;
};

export const validateBooking = ({description, scheduledDate, timeSlot, addressLine, city, pincode}) => {
	const errors = {};
	if (!description || description.trim().length < 10) {
		errors.description = 'Describe the work in at least 10 characters';
	}
	if (!scheduledDate) {
		errors.scheduledDate = 'Pick a date';
	} else if (scheduledDate < todayIso()) {
		errors.scheduledDate = 'Date cannot be in the past';
	}
	if (!timeSlot) {
		errors.timeSlot = 'Pick a time slot';
	}
	if (!addressLine || addressLine.trim().length < 5) {
		errors.addressLine = 'Enter your full address';
	}
	if (!city) {
		errors.city = 'City is required';
	}
	if (!isValidPincode(pincode)) {
		errors.pincode = 'Enter a valid 6-digit pincode';
	}
	return errors;
};

export const validateWorkerProfile = ({categoryIds, experienceYears, city, pincode, priceAmount, description}) => {
	const errors = {};
	if (!categoryIds || categoryIds.length === 0) {
		errors.categoryIds = 'Select at least one type of work';
	}
	if (experienceYears === '' || Number(experienceYears) < 0 || Number(experienceYears) > 60) {
		errors.experienceYears = 'Enter experience between 0 and 60 years';
	}
	if (!city) {
		errors.city = 'City is required';
	}
	if (!isValidPincode(pincode)) {
		errors.pincode = 'Enter a valid 6-digit pincode';
	}
	if (!priceAmount || Number(priceAmount) <= 0) {
		errors.priceAmount = 'Enter your price';
	}
	if (description && description.length > 400) {
		errors.description = 'Keep it under 400 characters';
	}
	return errors;
};

export const validateReview = ({rating}) => {
	const errors = {};
	if (!rating || rating < 1 || rating > 5) {
		errors.rating = 'Tap the stars to give a rating';
	}
	return errors;
};
