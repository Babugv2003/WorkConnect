import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Banknote, CreditCard, ShieldCheck, Smartphone} from 'lucide-react';

import {payBookingAction} from '../../actions/bookingActions';
import {showToastAction} from '../../actions/uiActions';
import {formatAmount} from '../../utils/format';
import {formatCardNumber, formatExpiry, getCardBrand, isUpiIdValid, onlyDigits, validateCard} from '../../utils/payment';
import AppButton from '../AppButton/AppButton';
import FormField from '../FormField/FormField';
import Modal from '../Modal/Modal';
import Receipt from '../Receipt/Receipt';
import SuccessCheck from '../SuccessCheck/SuccessCheck';

import css from './PaymentModal.module.less';

/**
 *
 * Usage of PaymentModal
 * <PaymentModal booking={bookingToPay} onClose={closeHandler} />
 *
 * Opens when booking is not null. The customer picks UPI, card or cash,
 * then sees the receipt. Test mode: no real money moves.
 *
 * Card safety: the full number stays in this form only to check it (Luhn, expiry, CVV).
 * Only the last 4 digits and the brand are sent to the server.
 *
 */

const METHODS = [
	{value: 'upi', label: 'UPI', icon: Smartphone},
	{value: 'card', label: 'Card', icon: CreditCard},
	{value: 'cash', label: 'Cash', icon: Banknote}
];

const EMPTY_CARD = {number: '', expiry: '', cvv: '', name: ''};

const MethodButton = ({method, selected, onSelect}) => {
	const clickHandler = useCallback(() => onSelect(method.value), [method.value, onSelect]);
	const Icon = method.icon;
	return (
		<button type="button" role="radio" aria-checked={selected} className={`${css.method} ${selected ? css.methodOn : ''}`} onClick={clickHandler}>
			<Icon size={18} aria-hidden="true" />
			{method.label}
		</button>
	);
};

MethodButton.propTypes = {
	method: PropTypes.shape({icon: PropTypes.elementType, label: PropTypes.string, value: PropTypes.string}).isRequired,
	onSelect: PropTypes.func.isRequired,
	selected: PropTypes.bool
};

const PaymentModal = ({booking, onClose}) => {
	const dispatch = useDispatch();
	const submitting = useSelector((state) => state.bookings.submitting);
	const [method, setMethod] = useState('upi');
	const [upiId, setUpiId] = useState('');
	const [card, setCard] = useState(EMPTY_CARD);
	const [errors, setErrors] = useState({});
	const [paidBooking, setPaidBooking] = useState(null);

	// Fresh form every time the modal opens for a booking
	useEffect(() => {
		setMethod('upi');
		setUpiId('');
		setCard(EMPTY_CARD);
		setErrors({});
		setPaidBooking(null);
	}, [booking?.id]);

	const methodHandler = useCallback((value) => {
		setMethod(value);
		setErrors({});
	}, []);

	const upiHandler = useCallback((event) => {
		setUpiId(event.target.value);
		setErrors({});
	}, []);

	const cardHandler = useCallback((event) => {
		const {name, value} = event.target;
		let cleanValue = value;
		if (name === 'number') {
			cleanValue = formatCardNumber(value);
		} else if (name === 'expiry') {
			cleanValue = formatExpiry(value);
		} else if (name === 'cvv') {
			cleanValue = onlyDigits(value).slice(0, 4);
		}
		setCard((current) => ({...current, [name]: cleanValue}));
		// Hide the old error for this field while the user fixes it
		setErrors((current) => ({...current, [name]: ''}));
	}, []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		const payment = {bookingId: booking.id, method};

		if (method === 'upi') {
			if (!isUpiIdValid(upiId)) {
				setErrors({upiId: 'Enter a UPI ID like name@okaxis'});
				return;
			}
			payment.upiId = upiId.trim();
		}
		if (method === 'card') {
			const cardErrors = validateCard(card);
			if (Object.keys(cardErrors).length > 0) {
				setErrors(cardErrors);
				return;
			}
			payment.cardLast4 = onlyDigits(card.number).slice(-4);
			payment.cardBrand = getCardBrand(card.number) || 'Card';
		}

		setErrors({});
		const result = await dispatch(payBookingAction(payment));
		if (result) {
			setCard(EMPTY_CARD);
			setPaidBooking(result);
			dispatch(showToastAction(`Paid ${formatAmount(result.amount)} to ${result.workerName.split(' ')[0]}`));
		}
	}, [booking, card, dispatch, method, upiId]);

	if (!booking) {
		return <Modal open={false} title="" onClose={onClose} />;
	}

	if (paidBooking) {
		return (
			<Modal open title="Payment done" onClose={onClose}>
				<div data-testid={'paymentDone'} className={css.done}>
					<SuccessCheck size={52} />
					<p className={css.doneText}>{paidBooking.workerName.split(' ')[0]} has been told. Keep this receipt for your records.</p>
					<Receipt booking={paidBooking} />
					<AppButton fullWidth onClick={onClose}>Close</AppButton>
				</div>
			</Modal>
		);
	}

	const brand = getCardBrand(card.number);
	const payLabel = method === 'cash' ? `I paid ${formatAmount(booking.amount)} in cash` : `Pay ${formatAmount(booking.amount)}`;

	return (
		<Modal open title={`Pay ${booking.workerName}`} onClose={onClose}>
			<form data-testid={'paymentModal'} className={css.form} onSubmit={submitHandler} noValidate>
				<div className={css.bill}>
					<span>{booking.categoryName} job</span>
					<strong>{formatAmount(booking.amount)}</strong>
				</div>

				<div className={css.methods} role="radiogroup" aria-label="Payment method">
					{METHODS.map((item) => <MethodButton key={item.value} method={item} selected={method === item.value} onSelect={methodHandler} />)}
				</div>

				{method === 'upi' ? (
					<FormField label="UPI ID" name="upiId" value={upiId} onChange={upiHandler} error={errors.upiId} placeholder="yourname@okaxis" autoComplete="off" hint="Any ID in the right format works in test mode." />
				) : null}

				{method === 'card' ? (
					<div className={css.card}>
						<FormField label={brand ? `Card number (${brand})` : 'Card number'} name="number" value={card.number} onChange={cardHandler} error={errors.number} placeholder="4111 1111 1111 1111" inputMode="numeric" autoComplete="off" />
						<div className={css.cardRow}>
							<FormField label="Expiry" name="expiry" value={card.expiry} onChange={cardHandler} error={errors.expiry} placeholder="MM/YY" inputMode="numeric" autoComplete="off" />
							<FormField label="CVV" name="cvv" type="password" value={card.cvv} onChange={cardHandler} error={errors.cvv} placeholder="123" inputMode="numeric" autoComplete="off" />
						</div>
						<FormField label="Name on card" name="name" value={card.name} onChange={cardHandler} error={errors.name} autoComplete="off" />
						<p className={css.hint}>Test card: 4111 1111 1111 1111, any future date, any 3 digits.</p>
					</div>
				) : null}

				{method === 'cash' ? (
					<p className={css.cashNote}>Pay {booking.workerName.split(' ')[0]} directly, then confirm here so the job is closed and you get a receipt.</p>
				) : null}

				<AppButton type="submit" size="large" fullWidth loading={submitting}>{payLabel}</AppButton>

				<p className={css.testMode}>
					<ShieldCheck size={15} aria-hidden="true" />
					Test mode. No real money is charged, and your full card number is never sent or stored.
				</p>
			</form>
		</Modal>
	);
};

PaymentModal.propTypes = {
	onClose: PropTypes.func.isRequired,
	booking: PropTypes.shape({
		amount: PropTypes.number,
		categoryName: PropTypes.string,
		id: PropTypes.string,
		workerName: PropTypes.string
	})
};

export {PaymentModal};

export default PaymentModal;
