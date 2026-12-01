import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';

import AppButton from '../AppButton/AppButton';
import FormField from '../FormField/FormField';
import Modal from '../Modal/Modal';

import css from './ReasonModal.module.less';

/**
 *
 * Usage of ReasonModal
 * <ReasonModal
 *     open={isOpen}
 *     title="Cancel booking"
 *     label="Why are you cancelling?"
 *     confirmText="Yes, cancel"
 *     onConfirm={(reason) => ...}
 *     onClose={closeHandler}
 * />
 *
 * Asks for a short reason before a "negative" action (cancel, reject).
 *
 */

const ReasonModal = ({open, title, label, confirmText = 'Confirm', loading = false, onConfirm, onClose}) => {
	const [reason, setReason] = useState('');
	const [error, setError] = useState('');

	// Clear the old text every time the modal opens
	useEffect(() => {
		if (open) {
			setReason('');
			setError('');
		}
	}, [open]);

	const changeHandler = useCallback((event) => setReason(event.target.value), []);

	const submitHandler = useCallback((event) => {
		event.preventDefault();
		if (reason.trim().length < 3) {
			setError('Please write a short reason');
			return;
		}
		onConfirm(reason.trim());
	}, [onConfirm, reason]);

	return (
		<Modal open={open} title={title} onClose={onClose}>
			<form data-testid={'reasonModal'} className={css.form} onSubmit={submitHandler}>
				<FormField label={label} name="reason" type="textarea" value={reason} onChange={changeHandler} error={error} maxLength={200} placeholder="Type here..." />
				<div className={css.actions}>
					<AppButton variant="secondary" onClick={onClose}>Go back</AppButton>
					<AppButton type="submit" variant="danger" loading={loading}>{confirmText}</AppButton>
				</div>
			</form>
		</Modal>
	);
};

ReasonModal.propTypes = {
	label: PropTypes.string.isRequired,
	onClose: PropTypes.func.isRequired,
	onConfirm: PropTypes.func.isRequired,
	open: PropTypes.bool.isRequired,
	title: PropTypes.string.isRequired,
	confirmText: PropTypes.string,
	loading: PropTypes.bool
};

export default ReasonModal;
