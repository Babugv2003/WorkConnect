import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {addReviewAction} from '../../actions/bookingActions';
import AppButton from '../../components/AppButton/AppButton';
import FormField from '../../components/FormField/FormField';
import Modal from '../../components/Modal/Modal';
import RatingStars from '../../components/RatingStars/RatingStars';
import {hasErrors, validateReview} from '../../utils/validators';

import css from './MyBookingsPage.module.less';

/**
 *
 * Usage of ReviewModal
 * <ReviewModal booking={bookingToReview} onClose={closeHandler} />
 *
 * Opens when booking is not null. Customer picks stars and writes a comment.
 *
 */

const RATING_WORDS = ['', 'Poor', 'Not good', 'Okay', 'Good', 'Excellent!'];

const ReviewModal = ({booking, onClose}) => {
	const dispatch = useDispatch();
	const submitting = useSelector((state) => state.bookings.submitting);
	const [rating, setRating] = useState(0);
	const [comment, setComment] = useState('');
	const [errors, setErrors] = useState({});

	// Fresh form for every booking
	useEffect(() => {
		setRating(0);
		setComment('');
		setErrors({});
	}, [booking?.id]);

	const ratingHandler = useCallback((value) => {
		setRating(value);
		setErrors({});
	}, []);

	const commentHandler = useCallback((event) => setComment(event.target.value), []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		const validationErrors = validateReview({rating});
		if (hasErrors(validationErrors)) {
			setErrors(validationErrors);
			return;
		}
		const saved = await dispatch(addReviewAction({bookingId: booking.id, rating, comment}));
		if (saved) {
			onClose();
		}
	}, [booking, comment, dispatch, onClose, rating]);

	return (
		<Modal open={Boolean(booking)} title={`Rate ${booking?.workerName || 'worker'}`} onClose={onClose}>
			<form data-testid={'reviewModal'} className={css.reviewForm} onSubmit={submitHandler}>
				<div className={css.ratingPicker}>
					<RatingStars rating={rating} onChange={ratingHandler} size="large" />
					<span className={css.ratingWord}>{RATING_WORDS[rating] || 'Tap a star'}</span>
					{errors.rating ? <span className={css.ratingError}>{errors.rating}</span> : null}
				</div>
				<FormField label="Tell others about the work (optional)" name="comment" type="textarea" value={comment} onChange={commentHandler} maxLength={300} placeholder="Was the worker on time? How was the quality?" />
				<AppButton type="submit" size="large" fullWidth loading={submitting}>Submit review</AppButton>
			</form>
		</Modal>
	);
};

ReviewModal.propTypes = {
	onClose: PropTypes.func.isRequired,
	booking: PropTypes.shape({
		id: PropTypes.string,
		workerName: PropTypes.string
	})
};

export default ReviewModal;
