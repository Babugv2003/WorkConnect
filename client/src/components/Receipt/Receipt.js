import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {Printer} from 'lucide-react';

import {TIME_SLOTS} from '../../constants/bookingStatus';
import {formatAmount, formatDate} from '../../utils/format';
import AppButton from '../AppButton/AppButton';

import css from './Receipt.module.less';

/**
 *
 * Usage of Receipt
 * <Receipt booking={paidBooking} />
 *
 * The payment receipt for one booking. "Print receipt" opens the browser's print
 * dialog with only this receipt on the page (choose "Save as PDF" to download it).
 *
 */

const METHOD_LABELS = {upi: 'UPI', card: 'Card', cash: 'Cash'};

const getSlotLabel = (value) => TIME_SLOTS.find((slot) => slot.value === value)?.label || value;

const formatPaidAt = (isoTime) => new Date(isoTime).toLocaleString('en-IN', {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'});

const Receipt = ({booking, showPrint = true}) => {
	const {payment, address} = booking;

	// Mark the body so the print styles in global.less hide everything except this receipt
	const printHandler = useCallback(() => {
		document.body.classList.add('printReceipt');
		window.print();
		document.body.classList.remove('printReceipt');
	}, []);

	if (!payment) {
		return null;
	}

	return (
		<div data-testid={'receipt'} className={css.wrap}>
			<section className={css.receipt} data-print-area="true" aria-label="Payment receipt">
				<header className={css.head}>
					<div>
						<p className={css.brand}>WorkConnect</p>
						<p className={css.small}>Payment receipt</p>
					</div>
					<span className={css.paid}>Paid</span>
				</header>

				<p className={css.amount}>{formatAmount(payment.amount)}</p>
				<p className={css.small}>{formatPaidAt(payment.paidAt)}</p>

				<dl className={css.rows}>
					<div><dt>Receipt no.</dt><dd className={css.mono}>{payment.transactionId}</dd></div>
					<div><dt>Paid with</dt><dd>{METHOD_LABELS[payment.method] || payment.method} · {payment.details}</dd></div>
					<div><dt>Work</dt><dd>{booking.categoryName} by {booking.workerName}</dd></div>
					<div><dt>Visit</dt><dd>{formatDate(booking.scheduledDate)}, {getSlotLabel(booking.timeSlot)}</dd></div>
					<div><dt>Address</dt><dd>{address.line}, {address.area ? `${address.area}, ` : ''}{address.city} {address.pincode}</dd></div>
					<div><dt>Customer</dt><dd>{booking.customerName}</dd></div>
				</dl>

				<p className={css.note}>Test payment. No money was charged. Booking #{booking.id}</p>
			</section>

			{showPrint ? <AppButton variant="secondary" size="small" icon={<Printer size={16} />} onClick={printHandler}>Print receipt</AppButton> : null}
		</div>
	);
};

Receipt.propTypes = {
	booking: PropTypes.shape({
		address: PropTypes.object.isRequired,
		categoryName: PropTypes.string,
		customerName: PropTypes.string,
		id: PropTypes.string.isRequired,
		payment: PropTypes.shape({
			amount: PropTypes.number,
			details: PropTypes.string,
			method: PropTypes.string,
			paidAt: PropTypes.string,
			transactionId: PropTypes.string
		}),
		scheduledDate: PropTypes.string,
		timeSlot: PropTypes.string,
		workerName: PropTypes.string
	}).isRequired,
	showPrint: PropTypes.bool
};

export {Receipt};

export default Receipt;
