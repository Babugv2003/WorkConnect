import PropTypes from 'prop-types';

import {BOOKING_STATUS, BOOKING_STATUS_LABELS} from '../../constants/bookingStatus';

import css from './BookingDetailsPage.module.less';

/**
 *
 * Usage of StatusTimeline
 * <StatusTimeline booking={booking} />
 *
 * Shows what already happened (with time and the worker's note),
 * then the steps still to come in grey, so the customer knows what to expect next.
 *
 */

const HAPPY_PATH = [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS, BOOKING_STATUS.COMPLETED];

// Plain words for each step, from the customer's side
const STEP_TEXT = {
	[BOOKING_STATUS.PENDING]: 'Request sent',
	[BOOKING_STATUS.ACCEPTED]: 'Worker accepted',
	[BOOKING_STATUS.IN_PROGRESS]: 'Work started',
	[BOOKING_STATUS.COMPLETED]: 'Job done',
	[BOOKING_STATUS.REJECTED]: 'Worker could not take it',
	[BOOKING_STATUS.CANCELLED]: 'Cancelled'
};

const formatTime = (isoTime) => new Date(isoTime).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'});

const StatusTimeline = ({booking}) => {
	const history = booking.statusHistory || [];
	const isClosed = [BOOKING_STATUS.CANCELLED, BOOKING_STATUS.REJECTED].includes(booking.status);
	const doneStatuses = history.map((step) => step.status);
	const upcoming = isClosed ? [] : HAPPY_PATH.filter((status) => !doneStatuses.includes(status));
	const isPaid = booking.paymentStatus === 'paid';

	return (
		<ol data-testid={'statusTimeline'} className={css.timeline}>
			{history.map((step, index) => (
				<li key={`${step.status}-${index}`} className={`${css.step} ${css.stepDone} ${css[`step_${step.status}`] || ''}`}>
					<span className={css.dot} aria-hidden="true" />
					<div>
						<p className={css.stepTitle}>{STEP_TEXT[step.status] || BOOKING_STATUS_LABELS[step.status]}</p>
						<p className={css.stepTime}>{formatTime(step.at)}</p>
						{step.note ? <p className={css.stepNote}>{step.note}</p> : null}
					</div>
				</li>
			))}
			{booking.status === BOOKING_STATUS.COMPLETED ? (
				<li className={`${css.step} ${isPaid ? css.stepDone : ''}`}>
					<span className={css.dot} aria-hidden="true" />
					<div>
						<p className={css.stepTitle}>{isPaid ? 'Paid' : 'Waiting for payment'}</p>
						{isPaid && booking.payment ? <p className={css.stepTime}>{formatTime(booking.payment.paidAt)}</p> : null}
					</div>
				</li>
			) : null}
			{upcoming.map((status) => (
				<li key={status} className={css.step}>
					<span className={css.dot} aria-hidden="true" />
					<p className={css.stepTitle}>{STEP_TEXT[status]}</p>
				</li>
			))}
		</ol>
	);
};

StatusTimeline.propTypes = {
	booking: PropTypes.shape({
		payment: PropTypes.object,
		paymentStatus: PropTypes.string,
		status: PropTypes.string.isRequired,
		statusHistory: PropTypes.arrayOf(PropTypes.shape({
			at: PropTypes.string,
			note: PropTypes.string,
			status: PropTypes.string
		}))
	}).isRequired
};

export default StatusTimeline;
