import PropTypes from 'prop-types';

import {useCallback, useEffect, useMemo, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Check, CreditCard, Inbox, Plus, Star} from 'lucide-react';

import {changeBookingStatusAction, fetchMyBookingsAction} from '../../actions/bookingActions';
import AppButton from '../../components/AppButton/AppButton';
import BookingCard from '../../components/BookingCard/BookingCard';
import EmptyState from '../../components/EmptyState/EmptyState';
import Loader from '../../components/Loader/Loader';
import PaymentModal from '../../components/PaymentModal/PaymentModal';
import ReasonModal from '../../components/ReasonModal/ReasonModal';
import Tabs from '../../components/Tabs/Tabs';
import {BOOKING_STATUS} from '../../constants/bookingStatus';
import {ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';

import ReviewModal from './ReviewModal';

import css from './MyBookingsPage.module.less';

/**
 *
 * MyBookingsPage (customer)
 * Tabs: Active / Completed / Cancelled
 * Customer can cancel a pending or accepted booking, pay a completed one, then rate it.
 *
 */

const TAB_STATUSES = {
	active: [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS],
	completed: [BOOKING_STATUS.COMPLETED],
	cancelled: [BOOKING_STATUS.CANCELLED, BOOKING_STATUS.REJECTED]
};

const CANCELLABLE = [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED];

// One booking with the buttons a customer can use
const CustomerBookingItem = ({booking, onCancel, onPay, onReview}) => {
	const cancelHandler = useCallback(() => onCancel(booking), [booking, onCancel]);
	const payHandler = useCallback(() => onPay(booking), [booking, onPay]);
	const reviewHandler = useCallback(() => onReview(booking), [booking, onReview]);
	const isCompleted = booking.status === BOOKING_STATUS.COMPLETED;
	const isPaid = booking.paymentStatus === 'paid';

	return (
		<BookingCard booking={booking} viewerRole={ROLES.CUSTOMER}>
			{CANCELLABLE.includes(booking.status) ? <AppButton variant="danger" size="small" onClick={cancelHandler}>Cancel</AppButton> : null}
			{isCompleted && !isPaid ? <AppButton size="small" icon={<CreditCard size={16} />} onClick={payHandler}>Pay now</AppButton> : null}
			{isCompleted && isPaid && !booking.isReviewed ? <AppButton size="small" icon={<Star size={16} />} onClick={reviewHandler}>Rate worker</AppButton> : null}
			{isCompleted && booking.isReviewed ? <span className={css.reviewed}><Check size={16} aria-hidden="true" /> Reviewed</span> : null}
		</BookingCard>
	);
};

CustomerBookingItem.propTypes = {
	booking: PropTypes.object.isRequired,
	onCancel: PropTypes.func.isRequired,
	onPay: PropTypes.func.isRequired,
	onReview: PropTypes.func.isRequired
};

const MyBookingsPage = () => {
	const dispatch = useDispatch();
	const {list, loading, submitting} = useSelector((state) => state.bookings);
	const [tab, setTab] = useState('active');
	const [bookingToCancel, setBookingToCancel] = useState(null);
	const [bookingToReview, setBookingToReview] = useState(null);
	const [bookingToPay, setBookingToPay] = useState(null);

	useEffect(() => {
		dispatch(fetchMyBookingsAction());
	}, [dispatch]);

	const tabs = useMemo(() => [
		{value: 'active', label: 'Active', count: list.filter((item) => TAB_STATUSES.active.includes(item.status)).length},
		{value: 'completed', label: 'Completed', count: list.filter((item) => TAB_STATUSES.completed.includes(item.status)).length},
		{value: 'cancelled', label: 'Cancelled', count: list.filter((item) => TAB_STATUSES.cancelled.includes(item.status)).length}
	], [list]);

	const visibleBookings = list.filter((item) => TAB_STATUSES[tab].includes(item.status));

	const closeCancelHandler = useCallback(() => setBookingToCancel(null), []);
	const closeReviewHandler = useCallback(() => setBookingToReview(null), []);
	const closePayHandler = useCallback(() => setBookingToPay(null), []);

	const confirmCancelHandler = useCallback(async (reason) => {
		const done = await dispatch(changeBookingStatusAction(bookingToCancel.id, BOOKING_STATUS.CANCELLED, reason));
		if (done) {
			setBookingToCancel(null);
		}
	}, [bookingToCancel, dispatch]);

	let content;
	if (loading && list.length === 0) {
		content = <Loader text="Loading your bookings..." />;
	} else if (visibleBookings.length === 0) {
		content = <EmptyState icon={<Inbox />} title={tab === 'active' ? 'No active bookings' : 'Nothing here yet'} message="When you book a worker, it will show up here." action={<AppButton to={ROUTES.SEARCH}>Find workers</AppButton>} />;
	} else {
		content = (
			<div className={css.list}>
				{visibleBookings.map((booking) => <CustomerBookingItem key={booking.id} booking={booking} onCancel={setBookingToCancel} onPay={setBookingToPay} onReview={setBookingToReview} />)}
			</div>
		);
	}

	return (
		<div data-testid={'myBookingsPage'} className={`container ${css.page}`}>
			<div className={css.head}>
				<div>
					<h1 className={css.title}>My bookings</h1>
					<p className={css.subtitle}>Track your requests and contact workers after they accept.</p>
				</div>
				<AppButton to={ROUTES.SEARCH} icon={<Plus size={18} />}>New booking</AppButton>
			</div>

			<Tabs tabs={tabs} active={tab} onChange={setTab} />
			<div className={css.content}>{content}</div>

			<ReasonModal open={Boolean(bookingToCancel)} title="Cancel booking" label="Why are you cancelling?" confirmText="Yes, cancel" loading={submitting} onConfirm={confirmCancelHandler} onClose={closeCancelHandler} />
			<ReviewModal booking={bookingToReview} onClose={closeReviewHandler} />
			<PaymentModal booking={bookingToPay} onClose={closePayHandler} />
		</div>
	);
};

export default MyBookingsPage;
