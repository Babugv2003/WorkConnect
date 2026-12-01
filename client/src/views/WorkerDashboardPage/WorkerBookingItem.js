import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {Check, Flag, Play} from 'lucide-react';

import AppButton from '../../components/AppButton/AppButton';
import BookingCard from '../../components/BookingCard/BookingCard';
import {BOOKING_STATUS} from '../../constants/bookingStatus';
import {ROLES} from '../../constants/roles';

/**
 *
 * Usage of WorkerBookingItem
 * <WorkerBookingItem booking={booking} busy={submitting} onChangeStatus={changeHandler} onAskReason={askHandler} onFinish={finishHandler} />
 *
 * Buttons depend on the status:
 *   pending     -> Accept / Reject
 *   accepted    -> Start job / Cancel
 *   in_progress -> Finish (opens the final bill form)
 *
 */

const WorkerBookingItem = ({booking, busy, onChangeStatus, onAskReason, onFinish}) => {
	const acceptHandler = useCallback(() => onChangeStatus(booking, BOOKING_STATUS.ACCEPTED), [booking, onChangeStatus]);
	const startHandler = useCallback(() => onChangeStatus(booking, BOOKING_STATUS.IN_PROGRESS), [booking, onChangeStatus]);
	const finishHandler = useCallback(() => onFinish(booking), [booking, onFinish]);
	const rejectHandler = useCallback(() => onAskReason(booking, BOOKING_STATUS.REJECTED), [booking, onAskReason]);
	const cancelHandler = useCallback(() => onAskReason(booking, BOOKING_STATUS.CANCELLED), [booking, onAskReason]);

	let actions = null;
	if (booking.status === BOOKING_STATUS.PENDING) {
		actions = (
			<>
				<AppButton variant="danger" size="small" onClick={rejectHandler} disabled={busy}>Reject</AppButton>
				<AppButton variant="success" size="small" icon={<Check size={16} />} onClick={acceptHandler} disabled={busy}>Accept</AppButton>
			</>
		);
	} else if (booking.status === BOOKING_STATUS.ACCEPTED) {
		actions = (
			<>
				<AppButton variant="danger" size="small" onClick={cancelHandler} disabled={busy}>Cancel</AppButton>
				<AppButton variant="ink" size="small" icon={<Play size={14} />} onClick={startHandler} disabled={busy}>Start job</AppButton>
			</>
		);
	} else if (booking.status === BOOKING_STATUS.IN_PROGRESS) {
		actions = <AppButton variant="success" size="small" icon={<Flag size={16} />} onClick={finishHandler} disabled={busy}>Finish job</AppButton>;
	}

	return <BookingCard booking={booking} viewerRole={ROLES.WORKER}>{actions}</BookingCard>;
};

WorkerBookingItem.propTypes = {
	booking: PropTypes.object.isRequired,
	onAskReason: PropTypes.func.isRequired,
	onChangeStatus: PropTypes.func.isRequired,
	onFinish: PropTypes.func.isRequired,
	busy: PropTypes.bool
};

export default WorkerBookingItem;
