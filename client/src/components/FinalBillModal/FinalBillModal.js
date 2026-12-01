import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {changeBookingStatusAction} from '../../actions/bookingActions';
import {BOOKING_STATUS} from '../../constants/bookingStatus';
import {formatAmount} from '../../utils/format';
import AppButton from '../AppButton/AppButton';
import FormField from '../FormField/FormField';
import Modal from '../Modal/Modal';

import css from '../RescheduleModal/RescheduleModal.module.less';

/**
 *
 * Usage of FinalBillModal
 * <FinalBillModal booking={bookingToComplete} onClose={closeHandler} />
 *
 * The worker finishes a job. The bill starts at the estimate; the worker can change it
 * (extra parts, more hours) and add a short note the customer will see in the timeline.
 *
 */

const FinalBillModal = ({booking, onClose}) => {
	const dispatch = useDispatch();
	const submitting = useSelector((state) => state.bookings.submitting);
	const [amount, setAmount] = useState('');
	const [note, setNote] = useState('');
	const [error, setError] = useState('');

	useEffect(() => {
		if (booking) {
			setAmount(String(booking.amount));
			setNote('');
			setError('');
		}
	}, [booking]);

	const amountHandler = useCallback((event) => setAmount(event.target.value.replace(/\D/g, '').slice(0, 6)), []);
	const noteHandler = useCallback((event) => setNote(event.target.value), []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		if (amount === '' || Number(amount) <= 0) {
			setError('Enter the amount to collect');
			return;
		}
		const done = await dispatch(changeBookingStatusAction(booking.id, BOOKING_STATUS.COMPLETED, note, Number(amount)));
		if (done) {
			onClose();
		}
	}, [amount, booking, dispatch, note, onClose]);

	const changed = booking && Number(amount) !== booking.amount;

	return (
		<Modal open={Boolean(booking)} title="Finish the job" onClose={onClose}>
			<form data-testid={'finalBillModal'} className={css.form} onSubmit={submitHandler}>
				<FormField
					label="Final bill (₹)"
					name="amount"
					value={amount}
					onChange={amountHandler}
					error={error}
					inputMode="numeric"
					hint={booking ? `Estimate was ${formatAmount(booking.amount)}${changed ? '. Tell the customer why it changed.' : ''}` : ''}
				/>
				<FormField label="Note for the customer (optional)" name="note" type="textarea" value={note} onChange={noteHandler} maxLength={200} placeholder="e.g. Replaced 2 switches, ₹180 for parts" />
				<div className={css.actions}>
					<AppButton variant="secondary" onClick={onClose}>Not yet</AppButton>
					<AppButton type="submit" variant="success" loading={submitting}>Mark completed</AppButton>
				</div>
			</form>
		</Modal>
	);
};

FinalBillModal.propTypes = {
	onClose: PropTypes.func.isRequired,
	booking: PropTypes.shape({
		amount: PropTypes.number,
		id: PropTypes.string
	})
};

export {FinalBillModal};

export default FinalBillModal;
