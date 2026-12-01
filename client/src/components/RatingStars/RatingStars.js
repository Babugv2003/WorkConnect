import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {Star} from 'lucide-react';

import css from './RatingStars.module.less';

/**
 *
 * Usage of RatingStars
 * Show a rating : <RatingStars rating={4.6} count={38} />
 * Pick a rating : <RatingStars rating={stars} onChange={setStars} size="large" />
 *
 */

const STARS = [1, 2, 3, 4, 5];

const StarButton = ({value, filled, onChange}) => {
	const clickHandler = useCallback(() => {
		onChange(value);
	}, [onChange, value]);

	return <button type="button" className={`${css.starButton} ${filled ? css.filled : ''}`} onClick={clickHandler} aria-label={`${value} star${value > 1 ? 's' : ''}`}><Star size={34} strokeWidth={1.5} fill={filled ? 'currentColor' : 'none'} aria-hidden="true" /></button>;
};

StarButton.propTypes = {
	filled: PropTypes.bool,
	onChange: PropTypes.func,
	value: PropTypes.number
};

const RatingStars = ({rating = 0, count, size = 'small', onChange}) => {
	if (onChange) {
		return (
			<div data-testid={'ratingInput'} className={`${css.stars} ${css[size]}`} role="radiogroup" aria-label="Rating">
				{STARS.map((value) => <StarButton key={value} value={value} filled={value <= rating} onChange={onChange} />)}
			</div>
		);
	}

	if (!rating) {
		return <span data-testid={'ratingNew'} className={css.newBadge}>New</span>;
	}

	return (
		<span data-testid={'ratingStars'} className={`${css.display} ${css[size]}`} aria-label={`Rated ${rating} out of 5`}>
			<Star size={14} className={css.star} fill="currentColor" aria-hidden="true" />
			<strong>{rating.toFixed(1)}</strong>
			{count !== undefined ? <span className={css.count}>({count})</span> : null}
		</span>
	);
};

RatingStars.propTypes = {
	count: PropTypes.number,
	onChange: PropTypes.func,
	rating: PropTypes.number,
	size: PropTypes.oneOf(['small', 'medium', 'large'])
};

export default RatingStars;
