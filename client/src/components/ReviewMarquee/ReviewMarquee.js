import PropTypes from 'prop-types';

import {Link} from 'react-router-dom';

import {getWorkerDetailsPath} from '../../constants/routes';
import {formatTimeAgo} from '../../utils/format';
import Avatar from '../Avatar/Avatar';
import RatingStars from '../RatingStars/RatingStars';

import css from './ReviewMarquee.module.less';

/**
 *
 * Usage of ReviewMarquee
 * <ReviewMarquee reviews={recentReviews} />
 *
 * Real reviews from customers, moving slowly from right to left.
 * Pauses when you point at it (or focus a link inside with the keyboard).
 * The list is drawn twice so the loop has no gap; the copy is hidden from screen readers.
 *
 */

const ReviewCard = ({review, hidden}) => (
	<li className={css.card} aria-hidden={hidden || undefined}>
		<RatingStars rating={review.rating} />
		<p className={css.comment}>“{review.comment}”</p>
		<div className={css.author}>
			<Avatar name={review.customer} src={review.customerAvatar} size={34} />
			<span className={css.authorText}>
				<strong>{review.customer}</strong>
				<span>
					hired <Link to={getWorkerDetailsPath(review.workerId)} tabIndex={hidden ? -1 : undefined}>{review.workerName}</Link>, {formatTimeAgo(review.createdAt)}
				</span>
			</span>
		</div>
	</li>
);

ReviewCard.propTypes = {
	hidden: PropTypes.bool,
	review: PropTypes.object.isRequired
};

const ReviewMarquee = ({reviews}) => {
	if (reviews.length === 0) {
		return null;
	}

	// Slower for longer lists, so the speed feels the same
	const duration = `${Math.max(30, reviews.length * 7)}s`;

	return (
		<div data-testid={'reviewMarquee'} className={css.marquee} style={{'--duration': duration}}>
			<ul className={css.track}>
				{reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
				{reviews.map((review) => <ReviewCard key={`copy-${review.id}`} review={review} hidden />)}
			</ul>
		</div>
	);
};

ReviewMarquee.propTypes = {
	reviews: PropTypes.array.isRequired
};

export default ReviewMarquee;
