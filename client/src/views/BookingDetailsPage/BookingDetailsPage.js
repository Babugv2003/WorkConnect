import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link, useParams} from 'react-router-dom';
import {ArrowLeft, CalendarClock, Check, CreditCard, Flag, MapPin, Play, Star} from 'lucide-react';

import {changeBookingStatusAction, fetchBookingAction} from '../../actions/bookingActions';
import AppButton from '../../components/AppButton/AppButton';
import Avatar from '../../components/Avatar/Avatar';
import CategoryIcon from '../../components/CategoryIcon/CategoryIcon';
import ContactButtons from '../../components/ContactButtons/ContactButtons';
import EmptyState from '../../components/EmptyState/EmptyState';
import FinalBillModal from '../../components/FinalBillModal/FinalBillModal';
import Lightbox from '../../components/Lightbox/Lightbox';
import Loader from '../../components/Loader/Loader';
import PaymentModal from '../../components/PaymentModal/PaymentModal';
import ReasonModal from '../../components/ReasonModal/ReasonModal';
import Receipt from '../../components/Receipt/Receipt';
import RescheduleModal from '../../components/RescheduleModal/RescheduleModal';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import {BOOKING_STATUS, TIME_SLOTS} from '../../constants/bookingStatus';
import {ROLES} from '../../constants/roles';
import {ROUTES, getWorkerDetailsPath} from '../../constants/routes';
import {formatAmount, formatDate} from '../../utils/format';
import ReviewModal from '../MyBookingsPage/ReviewModal';

import StatusTimeline from './StatusTimeline';

import css from './BookingDetailsPage.module.less';

/**
 *
 * BookingDetailsPage  (/bookings/:bookingId)
 * One booking for the customer, the worker or the admin:
 * timeline, the job, the address, the other person, and the next action
 * (pay, rate, move the visit, accept, finish ...).
 *
 */

const getSlotLabel = (value) => TIME_SLOTS.find((slot) => slot.value === value)?.label || value;

const CAN_RESCHEDULE = [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED];

const BookingDetailsPage = () => {
	const dispatch = useDispatch();
	const {bookingId} = useParams();
	const user = useSelector((state) => state.auth.user);
	const submitting = useSelector((state) => state.bookings.submitting);
	const booking = useSelector((state) => state.bookings.list.find((item) => item.id === bookingId));
	const [loading, setLoading] = useState(!booking);
	const [notFound, setNotFound] = useState(false);
	const [openModal, setOpenModal] = useState('');
	const [photoIndex, setPhotoIndex] = useState(null);

	// Always load a fresh copy (the list may be old, or empty after a page refresh)
	useEffect(() => {
		let active = true;
		dispatch(fetchBookingAction(bookingId)).then((result) => {
			if (active) {
				setLoading(false);
				setNotFound(!result);
			}
		});
		return () => {
			active = false;
		};
	}, [bookingId, dispatch]);

	const closeModalHandler = useCallback(() => setOpenModal(''), []);
	const openPayHandler = useCallback(() => setOpenModal('pay'), []);
	const openReviewHandler = useCallback(() => setOpenModal('review'), []);
	const openRescheduleHandler = useCallback(() => setOpenModal('reschedule'), []);
	const openCancelHandler = useCallback(() => setOpenModal('cancel'), []);
	const openRejectHandler = useCallback(() => setOpenModal('reject'), []);
	const openFinishHandler = useCallback(() => setOpenModal('finish'), []);

	const acceptHandler = useCallback(() => dispatch(changeBookingStatusAction(bookingId, BOOKING_STATUS.ACCEPTED)), [bookingId, dispatch]);
	const startHandler = useCallback(() => dispatch(changeBookingStatusAction(bookingId, BOOKING_STATUS.IN_PROGRESS)), [bookingId, dispatch]);

	const confirmReasonHandler = useCallback(async (reason) => {
		const status = openModal === 'reject' ? BOOKING_STATUS.REJECTED : BOOKING_STATUS.CANCELLED;
		const done = await dispatch(changeBookingStatusAction(bookingId, status, reason));
		if (done) {
			setOpenModal('');
		}
	}, [bookingId, dispatch, openModal]);

	const isWorker = user.role === ROLES.WORKER;
	const backPath = isWorker ? ROUTES.WORKER_DASHBOARD : user.role === ROLES.ADMIN ? ROUTES.ADMIN : ROUTES.MY_BOOKINGS;
	const backLabel = isWorker ? 'Dashboard' : user.role === ROLES.ADMIN ? 'Admin' : 'My bookings';

	if (loading && !booking) {
		return <div className="container"><Loader text="Opening booking..." /></div>;
	}
	if (notFound || !booking) {
		return (
			<div className={`container ${css.page}`}>
				<EmptyState title="Booking not found" message="It may belong to another account, or the link is wrong." action={<AppButton to={backPath}>Back to {backLabel}</AppButton>} />
			</div>
		);
	}

	const {address, status} = booking;
	const isCustomer = user.role === ROLES.CUSTOMER;
	const otherName = isCustomer ? booking.workerName : booking.customerName;
	const otherAvatar = isCustomer ? booking.workerAvatar : booking.customerAvatar;
	const otherPhone = isCustomer ? booking.workerPhone : booking.customerPhone;
	const isCompleted = status === BOOKING_STATUS.COMPLETED;
	const isPaid = booking.paymentStatus === 'paid';
	const photos = booking.photos || [];

	// The one thing this person should do next
	let nextStep = null;
	if (isCustomer && isCompleted && !isPaid) {
		nextStep = <AppButton size="large" fullWidth icon={<CreditCard size={18} />} onClick={openPayHandler}>Pay {formatAmount(booking.amount)}</AppButton>;
	} else if (isCustomer && isCompleted && !booking.isReviewed) {
		nextStep = <AppButton size="large" fullWidth icon={<Star size={18} />} onClick={openReviewHandler}>Rate {booking.workerName.split(' ')[0]}</AppButton>;
	} else if (isWorker && status === BOOKING_STATUS.PENDING) {
		nextStep = <AppButton size="large" fullWidth variant="success" icon={<Check size={18} />} onClick={acceptHandler} loading={submitting}>Accept job</AppButton>;
	} else if (isWorker && status === BOOKING_STATUS.ACCEPTED) {
		nextStep = <AppButton size="large" fullWidth variant="ink" icon={<Play size={16} />} onClick={startHandler} loading={submitting}>Start job</AppButton>;
	} else if (isWorker && status === BOOKING_STATUS.IN_PROGRESS) {
		nextStep = <AppButton size="large" fullWidth variant="success" icon={<Flag size={18} />} onClick={openFinishHandler}>Finish and send bill</AppButton>;
	}

	const canCancel = (isCustomer && CAN_RESCHEDULE.includes(status)) || (isWorker && status === BOOKING_STATUS.ACCEPTED);
	const canReschedule = user.role !== ROLES.ADMIN && CAN_RESCHEDULE.includes(status);

	let amountLabel = 'Estimate';
	if (isCompleted) {
		amountLabel = isPaid ? 'Paid' : 'Final bill';
	}

	return (
		<div data-testid={'bookingDetailsPage'} className={`container ${css.page}`}>
			<Link to={backPath} className={css.back}><ArrowLeft size={16} aria-hidden="true" />{backLabel}</Link>

			<header className={css.head}>
				<span className={css.icon}><CategoryIcon slug={booking.categorySlug} size={24} /></span>
				<div className={css.headText}>
					<h1 className={css.title}>{booking.categoryName}</h1>
					<p className={css.meta}>Booked {formatDate(booking.createdAt.slice(0, 10))} · #{booking.id}</p>
				</div>
				<StatusBadge status={status} />
			</header>

			<div className={css.layout}>
				<div className={css.main}>
					<section className={css.section}>
						<h2 className={css.sectionTitle}>The job</h2>
						<p className={css.description}>{booking.description}</p>
						{photos.length > 0 ? (
							<ul className={css.photos}>
								{photos.map((photo, index) => (
									<li key={photo.id}>
										<button type="button" className={css.photo} onClick={() => setPhotoIndex(index)} aria-label={`Open photo ${index + 1}`}>
											<img src={photo.url} alt="" />
										</button>
									</li>
								))}
							</ul>
						) : null}
						<ul className={css.facts}>
							<li><CalendarClock size={17} aria-hidden="true" /><span><strong>{formatDate(booking.scheduledDate)}</strong>, {getSlotLabel(booking.timeSlot)}</span></li>
							<li><MapPin size={17} aria-hidden="true" /><span>{address.line}, {address.area ? `${address.area}, ` : ''}{address.city} {address.pincode}</span></li>
						</ul>
						{canReschedule ? <button type="button" className={css.textButton} onClick={openRescheduleHandler}>Change date or time</button> : null}
						{booking.cancelReason ? <p className={css.reason}>Reason given: {booking.cancelReason}</p> : null}
					</section>

					<section className={css.section}>
						<h2 className={css.sectionTitle}>Progress</h2>
						<StatusTimeline booking={booking} />
					</section>

					{isPaid && booking.payment ? (
						<section className={css.section}>
							<h2 className={css.sectionTitle}>Receipt</h2>
							<Receipt booking={booking} />
						</section>
					) : null}
				</div>

				<aside className={css.side}>
					<div className={css.panel}>
						<div className={css.person}>
							<Avatar name={otherName} src={otherAvatar} size={52} />
							<div>
								<p className={css.personRole}>{isCustomer ? 'Your worker' : 'Customer'}</p>
								{isCustomer ? <Link to={getWorkerDetailsPath(booking.workerId)} className={css.personName}>{otherName}</Link> : <p className={css.personName}>{otherName}</p>}
							</div>
						</div>

						{otherPhone ? <ContactButtons phone={otherPhone} name={otherName.split(' ')[0]} /> : (
							<p className={css.hidden}>{status === BOOKING_STATUS.PENDING ? 'Phone numbers are shared once the worker accepts.' : 'Contact details are hidden for closed bookings.'}</p>
						)}

						<div className={css.amount}>
							<span>{amountLabel}</span>
							<strong>{formatAmount(booking.amount)}</strong>
						</div>

						{nextStep}

						{isCustomer && isCompleted && isPaid && booking.isReviewed ? <p className={css.allDone}><Check size={16} aria-hidden="true" /> Paid and reviewed. All done.</p> : null}

						{isWorker && status === BOOKING_STATUS.PENDING ? <AppButton variant="ghost" fullWidth onClick={openRejectHandler}>Can't take this job</AppButton> : null}
						{canCancel ? <AppButton variant="ghost" fullWidth onClick={openCancelHandler}>Cancel booking</AppButton> : null}
					</div>
				</aside>
			</div>

			<PaymentModal booking={openModal === 'pay' ? booking : null} onClose={closeModalHandler} />
			<ReviewModal booking={openModal === 'review' ? booking : null} onClose={closeModalHandler} />
			<RescheduleModal booking={openModal === 'reschedule' ? booking : null} onClose={closeModalHandler} />
			<FinalBillModal booking={openModal === 'finish' ? booking : null} onClose={closeModalHandler} />
			<ReasonModal
				open={openModal === 'cancel' || openModal === 'reject'}
				title={openModal === 'reject' ? 'Turn down this job' : 'Cancel booking'}
				label={openModal === 'reject' ? 'Tell the customer why' : 'Why are you cancelling?'}
				confirmText={openModal === 'reject' ? 'Turn down' : 'Yes, cancel'}
				loading={submitting}
				onConfirm={confirmReasonHandler}
				onClose={closeModalHandler}
			/>
			<Lightbox images={photos.map((photo) => ({src: photo.url}))} index={photoIndex} onChange={setPhotoIndex} />
		</div>
	);
};

export default BookingDetailsPage;
