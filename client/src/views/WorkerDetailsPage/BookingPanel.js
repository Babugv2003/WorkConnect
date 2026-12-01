import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {useSelector} from 'react-redux';
import {useLocation, useNavigate} from 'react-router-dom';

import AppButton from '../../components/AppButton/AppButton';
import ContactButtons from '../../components/ContactButtons/ContactButtons';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import SuccessCheck from '../../components/SuccessCheck/SuccessCheck';
import {BOOKING_STATUS} from '../../constants/bookingStatus';
import {ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';
import {AVAILABILITY} from '../../constants/workerOptions';
import {formatPrice} from '../../utils/format';

import BookingForm from './BookingForm';

import css from './WorkerDetailsPage.module.less';

/**
 *
 * Usage of BookingPanel
 * <BookingPanel worker={worker} />
 *
 * Decides what the right side of the worker page shows:
 * login button / booking form / "request sent" / contact buttons (after accept).
 *
 */

const OPEN_STATUSES = [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS];

const BookingPanel = ({worker}) => {
	const navigate = useNavigate();
	const location = useLocation();
	const user = useSelector((state) => state.auth.user);
	const bookings = useSelector((state) => state.bookings.list);

	// The customer's latest open booking with this worker (if any)
	const openBooking = bookings.find((booking) => booking.workerId === worker.id && OPEN_STATUSES.includes(booking.status));
	const isAvailable = worker.availability === AVAILABILITY.AVAILABLE;

	const loginHandler = useCallback(() => {
		navigate(ROUTES.LOGIN, {state: {from: location.pathname}});
	}, [location.pathname, navigate]);

	let body;
	if (!user) {
		body = (
			<>
				<p className={css.panelText}>Login to send a booking request to {worker.name.split(' ')[0]}.</p>
				<AppButton size="large" fullWidth onClick={loginHandler}>Login to book</AppButton>
			</>
		);
	} else if (user.role !== ROLES.CUSTOMER) {
		body = <p className={css.panelText}>Only customer accounts can book workers.</p>;
	} else if (openBooking) {
		const isAccepted = openBooking.status !== BOOKING_STATUS.PENDING;
		body = (
			<div className={css.openBooking}>
				{isAccepted ? <StatusBadge status={openBooking.status} /> : <SuccessCheck size={52} />}
				<p className={css.panelText}>
					{isAccepted ? `${worker.name.split(' ')[0]} accepted your request. You can now contact directly.` : 'Request sent! You will get a notification when the worker replies.'}
				</p>
				{isAccepted && openBooking.workerPhone ? <ContactButtons phone={openBooking.workerPhone} name={worker.name.split(' ')[0]} /> : null}
				<AppButton to={ROUTES.MY_BOOKINGS} variant="secondary" fullWidth>View my bookings</AppButton>
			</div>
		);
	} else if (!isAvailable) {
		body = <p className={css.panelText}>{worker.name.split(' ')[0]} is busy right now. Please check again later or try another worker.</p>;
	} else {
		body = <BookingForm worker={worker} />;
	}

	return (
		<div data-testid={'bookingPanel'} className={css.panel}>
			<div className={css.panelHead}>
				<div>
					<span className={css.panelLabel}>Starting price</span>
					<span className={css.panelPrice}>{formatPrice(worker.priceAmount, worker.priceType)}</span>
				</div>
				<StatusBadge status={worker.availability} />
			</div>
			{body}
		</div>
	);
};

BookingPanel.propTypes = {
	worker: PropTypes.shape({
		availability: PropTypes.string,
		id: PropTypes.string.isRequired,
		name: PropTypes.string.isRequired,
		priceAmount: PropTypes.number,
		priceType: PropTypes.string
	}).isRequired
};

export default BookingPanel;
