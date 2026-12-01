import PropTypes from 'prop-types';

import {useCallback, useEffect, useMemo, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Calendar, Camera, CircleAlert, CircleCheck, ClipboardList, Hourglass, Inbox, Pencil, Star, Wallet} from 'lucide-react';

import {changeBookingStatusAction, fetchMyBookingsAction} from '../../actions/bookingActions';
import {fetchMyProfileAction, updateMyAvailabilityAction} from '../../actions/workerActions';
import AppButton from '../../components/AppButton/AppButton';
import EmptyState from '../../components/EmptyState/EmptyState';
import Loader from '../../components/Loader/Loader';
import FinalBillModal from '../../components/FinalBillModal/FinalBillModal';
import ReasonModal from '../../components/ReasonModal/ReasonModal';
import StatCard from '../../components/StatCard/StatCard';
import Tabs from '../../components/Tabs/Tabs';
import {BOOKING_STATUS} from '../../constants/bookingStatus';
import {ROUTES} from '../../constants/routes';
import {AVAILABILITY, VERIFICATION_STATUS} from '../../constants/workerOptions';
import {formatAmount} from '../../utils/format';
import {getProfileStrength} from '../../utils/profileStrength';

import WorkerBookingItem from './WorkerBookingItem';

import css from './WorkerDashboardPage.module.less';

/**
 *
 * WorkerDashboardPage
 * Availability switch, profile status banner, stats and booking requests.
 *
 */

const TAB_STATUSES = {
	requests: [BOOKING_STATUS.PENDING],
	upcoming: [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS],
	history: [BOOKING_STATUS.COMPLETED, BOOKING_STATUS.REJECTED, BOOKING_STATUS.CANCELLED]
};

const REASON_TEXT = {
	[BOOKING_STATUS.REJECTED]: {title: 'Reject request', label: 'Tell the customer why (e.g. not available that day)', confirm: 'Reject'},
	[BOOKING_STATUS.CANCELLED]: {title: 'Cancel booking', label: 'Why are you cancelling?', confirm: 'Cancel booking'}
};

// Message at the top that tells the worker what to do next
const ProfileBanner = ({profile, strength}) => {
	if (profile.categoryIds.length === 0) {
		return (
			<div className={`${css.banner} ${css.bannerWarn}`}>
				<span><Pencil size={16} aria-hidden="true" /> <strong>Complete your profile</strong> so customers can find you.</span>
				<AppButton to={ROUTES.WORKER_PROFILE} size="small" variant="ink">Complete profile</AppButton>
			</div>
		);
	}
	if (profile.verificationStatus === VERIFICATION_STATUS.PENDING) {
		return <div className={`${css.banner} ${css.bannerInfo}`}><span><Hourglass size={16} aria-hidden="true" /> <strong>Profile under review.</strong> You will appear in search after the admin verifies you.</span></div>;
	}
	if (profile.verificationStatus === VERIFICATION_STATUS.APPROVED && strength < 100) {
		return (
			<div className={`${css.banner} ${css.bannerInfo}`}>
				<span><Camera size={16} aria-hidden="true" /> <strong>Your profile is {strength}% complete.</strong> Add your photo and photos of your work to get more bookings.</span>
				<AppButton to={ROUTES.WORKER_PROFILE} size="small" variant="ink">Improve profile</AppButton>
			</div>
		);
	}
	if (profile.verificationStatus === VERIFICATION_STATUS.REJECTED) {
		return (
			<div className={`${css.banner} ${css.bannerError}`}>
				<span><CircleAlert size={16} aria-hidden="true" /> <strong>Profile needs changes:</strong> {profile.rejectionReason}</span>
				<AppButton to={ROUTES.WORKER_PROFILE} size="small" variant="ink">Edit profile</AppButton>
			</div>
		);
	}
	return null;
};

ProfileBanner.propTypes = {
	profile: PropTypes.shape({
		categoryIds: PropTypes.array,
		rejectionReason: PropTypes.string,
		verificationStatus: PropTypes.string
	}).isRequired,
	strength: PropTypes.number
};

const WorkerDashboardPage = () => {
	const dispatch = useDispatch();
	const user = useSelector((state) => state.auth.user);
	const {myProfile: profile, myProfileLoading} = useSelector((state) => state.workers);
	const {list: bookings, loading: bookingsLoading, submitting} = useSelector((state) => state.bookings);
	const [tab, setTab] = useState('requests');
	const [reasonTarget, setReasonTarget] = useState(null);
	const [bookingToFinish, setBookingToFinish] = useState(null);

	useEffect(() => {
		dispatch(fetchMyProfileAction());
		dispatch(fetchMyBookingsAction());
	}, [dispatch]);

	const counts = useMemo(() => ({
		requests: bookings.filter((item) => TAB_STATUSES.requests.includes(item.status)).length,
		upcoming: bookings.filter((item) => TAB_STATUSES.upcoming.includes(item.status)).length,
		history: bookings.filter((item) => TAB_STATUSES.history.includes(item.status)).length
	}), [bookings]);

	const tabs = [
		{value: 'requests', label: 'New requests', count: counts.requests},
		{value: 'upcoming', label: 'Upcoming', count: counts.upcoming},
		{value: 'history', label: 'History', count: counts.history}
	];

	const visibleBookings = bookings.filter((item) => TAB_STATUSES[tab].includes(item.status));
	const isAvailable = profile?.availability === AVAILABILITY.AVAILABLE;

	const availabilityHandler = useCallback(() => {
		dispatch(updateMyAvailabilityAction(isAvailable ? AVAILABILITY.BUSY : AVAILABILITY.AVAILABLE));
	}, [dispatch, isAvailable]);

	const changeStatusHandler = useCallback((booking, status) => {
		dispatch(changeBookingStatusAction(booking.id, status));
	}, [dispatch]);

	const askReasonHandler = useCallback((booking, status) => {
		setReasonTarget({booking, status});
	}, []);

	const closeReasonHandler = useCallback(() => setReasonTarget(null), []);

	const finishHandler = useCallback((booking) => setBookingToFinish(booking), []);

	const closeFinishHandler = useCallback(() => setBookingToFinish(null), []);

	const confirmReasonHandler = useCallback(async (reason) => {
		const done = await dispatch(changeBookingStatusAction(reasonTarget.booking.id, reasonTarget.status, reason));
		if (done) {
			setReasonTarget(null);
		}
	}, [dispatch, reasonTarget]);

	if (!profile && myProfileLoading) {
		return <Loader text="Loading your dashboard..." />;
	}

	let content;
	if (bookingsLoading && bookings.length === 0) {
		content = <Loader text="Loading bookings..." />;
	} else if (visibleBookings.length === 0) {
		content = <EmptyState icon={tab === 'requests' ? <Inbox /> : <ClipboardList />} title={tab === 'requests' ? 'No new requests' : 'Nothing here yet'} message={tab === 'requests' ? 'Keep your status "Available" to get more requests.' : 'Your jobs will show up here.'} />;
	} else {
		content = (
			<div className={css.list}>
				{visibleBookings.map((booking) => <WorkerBookingItem key={booking.id} booking={booking} busy={submitting} onChangeStatus={changeStatusHandler} onAskReason={askReasonHandler} onFinish={finishHandler} />)}
			</div>
		);
	}

	const reasonText = reasonTarget ? REASON_TEXT[reasonTarget.status] : REASON_TEXT[BOOKING_STATUS.CANCELLED];

	return (
		<div data-testid={'workerDashboardPage'} className={`container ${css.page}`}>
			<div className={css.head}>
				<div>
					<h1 className={css.title}>Welcome back, {user.name.split(' ')[0]}</h1>
				</div>

				{profile ? (
					<button type="button" className={`${css.availability} ${isAvailable ? css.isAvailable : css.isBusy}`} onClick={availabilityHandler} aria-pressed={isAvailable}>
						<span className={css.knob} aria-hidden="true" />
						<span className={css.availabilityText}>
							<strong>{isAvailable ? 'Available' : 'Busy'}</strong>
							<small>Tap to change</small>
						</span>
					</button>
				) : null}
			</div>

			{profile ? <ProfileBanner profile={profile} strength={getProfileStrength({...profile, avatarUrl: user.avatarUrl}).percent} /> : null}

			{profile ? (
				<div className={css.stats}>
					<StatCard icon={<Inbox size={18} />} label="New requests" value={counts.requests} tone="yellow" />
					<StatCard icon={<Calendar size={18} />} label="Upcoming jobs" value={counts.upcoming} tone="blue" />
					<StatCard icon={<CircleCheck size={18} />} label="Jobs done" value={profile.completedJobs} tone="green" />
					<StatCard icon={<Wallet size={18} />} label="Payments received" value={formatAmount(profile.totalEarnings)} tone="purple" />
					<StatCard icon={<Star size={18} />} label={`Rating (${profile.ratingCount})`} value={profile.ratingAvg ? profile.ratingAvg.toFixed(1) : 'New'} tone="orange" />
				</div>
			) : null}

			<Tabs tabs={tabs} active={tab} onChange={setTab} />
			<div className={css.content}>{content}</div>

			<FinalBillModal booking={bookingToFinish} onClose={closeFinishHandler} />
			<ReasonModal open={Boolean(reasonTarget)} title={reasonText.title} label={reasonText.label} confirmText={reasonText.confirm} loading={submitting} onConfirm={confirmReasonHandler} onClose={closeReasonHandler} />
		</div>
	);
};

export default WorkerDashboardPage;
