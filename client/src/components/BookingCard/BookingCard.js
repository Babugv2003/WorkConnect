import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';

import {Link} from 'react-router-dom';
import {Calendar, IndianRupee, MapPin} from 'lucide-react';

import {BOOKING_STATUS, TIME_SLOTS} from '../../constants/bookingStatus';
import {ROLES} from '../../constants/roles';
import {getBookingDetailsPath, getWorkerDetailsPath} from '../../constants/routes';
import {formatAmount, formatDate} from '../../utils/format';
import ContactButtons from '../ContactButtons/ContactButtons';
import Lightbox from '../Lightbox/Lightbox';
import StatusBadge from '../StatusBadge/StatusBadge';
import CategoryIcon from '../CategoryIcon/CategoryIcon';

import css from './BookingCard.module.less';

/**
 *
 * Usage of BookingCard
 * <BookingCard booking={booking} viewerRole="customer">
 *     <AppButton>Cancel</AppButton>     <- action buttons go inside as children
 * </BookingCard>
 *
 * viewerRole decides whose name and phone we show:
 * the customer sees the worker, the worker sees the customer.
 * Photos the customer attached are shown as small thumbnails (tap to enlarge).
 * The title links to the full booking page (timeline, payment, receipt).
 *
 */

const getSlotLabel = (value) => TIME_SLOTS.find((slot) => slot.value === value)?.label || value;

const getAmountNote = (booking) => {
	if (booking.status !== BOOKING_STATUS.COMPLETED) {
		return '(estimate)';
	}
	return booking.paymentStatus === 'paid' ? '(paid)' : '(final bill, not paid yet)';
};

const PhotoThumb = ({photo, index, onOpen}) => {
	const clickHandler = useCallback(() => onOpen(index), [index, onOpen]);
	return (
		<li>
			<button type="button" className={css.photo} onClick={clickHandler} aria-label={`Open photo ${index + 1}`}>
				<img src={photo.url} alt="" />
			</button>
		</li>
	);
};

PhotoThumb.propTypes = {
	index: PropTypes.number,
	onOpen: PropTypes.func,
	photo: PropTypes.shape({url: PropTypes.string})
};

const BookingCard = ({booking, viewerRole, children}) => {
	const [viewerIndex, setViewerIndex] = useState(null);
	const photos = booking.photos || [];
	const isCustomer = viewerRole === ROLES.CUSTOMER;
	const otherName = isCustomer ? booking.workerName : booking.customerName;
	const otherPhone = isCustomer ? booking.workerPhone : booking.customerPhone;
	const {address} = booking;

	return (
		<article data-testid={'bookingCard'} className={`${css.card} ${css[booking.status]}`}>
			<div className={css.head}>
				<span className={css.icon}><CategoryIcon slug={booking.categorySlug} size={20} /></span>
				<div className={css.titleBlock}>
					<h3 className={css.title}><Link to={getBookingDetailsPath(booking.id)} className={css.titleLink}>{booking.categoryName}</Link></h3>
					<p className={css.subtitle}>
						{isCustomer ? 'Worker: ' : 'Customer: '}
						{isCustomer ? <Link to={getWorkerDetailsPath(booking.workerId)} className={css.link}>{otherName}</Link> : <strong>{otherName}</strong>}
					</p>
				</div>
				<StatusBadge status={booking.status} />
			</div>

			<p className={css.description}>“{booking.description}”</p>

			{photos.length > 0 ? (
				<ul className={css.photos} aria-label="Photos from the customer">
					{photos.map((photo, index) => <PhotoThumb key={photo.id} photo={photo} index={index} onOpen={setViewerIndex} />)}
				</ul>
			) : null}

			<ul className={css.details}>
				<li><Calendar size={16} aria-hidden="true" />{formatDate(booking.scheduledDate)}, {getSlotLabel(booking.timeSlot)}</li>
				<li><MapPin size={16} aria-hidden="true" />{address.line}, {address.area ? `${address.area}, ` : ''}{address.city} - {address.pincode}</li>
				<li><IndianRupee size={16} aria-hidden="true" />{formatAmount(booking.amount)} {getAmountNote(booking)}</li>
			</ul>

			{booking.status === BOOKING_STATUS.CANCELLED && booking.cancelReason ? <p className={css.reason}>Reason: {booking.cancelReason}</p> : null}

			{otherPhone || children ? (
				<div className={css.footer}>
					{otherPhone ? <ContactButtons phone={otherPhone} name={otherName.split(' ')[0]} /> : <span />}
					{children ? <div className={css.actions}>{children}</div> : null}
				</div>
			) : null}

			<Lightbox images={photos.map((photo) => ({src: photo.url}))} index={viewerIndex} onChange={setViewerIndex} />
		</article>
	);
};

BookingCard.propTypes = {
	booking: PropTypes.shape({
		address: PropTypes.object.isRequired,
		amount: PropTypes.number,
		cancelReason: PropTypes.string,
		categorySlug: PropTypes.string,
		categoryName: PropTypes.string,
		customerName: PropTypes.string,
		customerPhone: PropTypes.string,
		description: PropTypes.string,
		id: PropTypes.string.isRequired,
		paymentStatus: PropTypes.string,
		photos: PropTypes.array,
		scheduledDate: PropTypes.string,
		status: PropTypes.string.isRequired,
		timeSlot: PropTypes.string,
		workerId: PropTypes.string,
		workerName: PropTypes.string,
		workerPhone: PropTypes.string
	}).isRequired,
	viewerRole: PropTypes.oneOf([ROLES.CUSTOMER, ROLES.WORKER, ROLES.ADMIN]).isRequired,
	children: PropTypes.node
};

export default BookingCard;
