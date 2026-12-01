import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {rescheduleBookingAction} from '../../actions/bookingActions';
import {TIME_SLOTS} from '../../constants/bookingStatus';
import {todayIso} from '../../utils/format';
import AppButton from '../AppButton/AppButton';
import FormField from '../FormField/FormField';
import Modal from '../Modal/Modal';

import css from './RescheduleModal.module.less';

/**
 *
 * Usage of RescheduleModal
 * <RescheduleModal booking={bookingToMove} onClose={closeHandler} />
 *
 * Pick a new date and time slot. Works until the job is started.
 *
 */

const RescheduleModal = ({booking, onClose}) => {
	const dispatch = useDispatch();
	const submitting = useSelector((state) => state.bookings.submitting);
	const [form, setForm] = useState({scheduledDate: '', timeSlot: ''});
	const [error, setError] = useState('');

	useEffect(() => {
		if (booking) {
			setForm({scheduledDate: booking.scheduledDate, timeSlot: booking.timeSlot});
			setError('');
		}
	}, [booking]);

	const changeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setForm((current) => ({...current, [name]: value}));
	}, []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		if (!form.scheduledDate || form.scheduledDate < todayIso()) {
			setError('Pick today or a later date');
			return;
		}
		if (form.scheduledDate === booking.scheduledDate && form.timeSlot === booking.timeSlot) {
			setError('This is the same date and time as now');
			return;
		}
		const done = await dispatch(rescheduleBookingAction(booking.id, form));
		if (done) {
			onClose();
		}
	}, [booking, dispatch, form, onClose]);

	return (
		<Modal open={Boolean(booking)} title="Change visit time" onClose={onClose}>
			<form data-testid={'rescheduleModal'} className={css.form} onSubmit={submitHandler}>
				<FormField label="New date" name="scheduledDate" type="date" min={todayIso()} value={form.scheduledDate} onChange={changeHandler} error={error} />
				<FormField label="Time" name="timeSlot" type="select" value={form.timeSlot} onChange={changeHandler} options={TIME_SLOTS} />
				<div className={css.actions}>
					<AppButton variant="secondary" onClick={onClose}>Keep current time</AppButton>
					<AppButton type="submit" loading={submitting}>Move visit</AppButton>
				</div>
			</form>
		</Modal>
	);
};

RescheduleModal.propTypes = {
	onClose: PropTypes.func.isRequired,
	booking: PropTypes.shape({
		id: PropTypes.string,
		scheduledDate: PropTypes.string,
		timeSlot: PropTypes.string
	})
};

export {RescheduleModal};

export default RescheduleModal;
