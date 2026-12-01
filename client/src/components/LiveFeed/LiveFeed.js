import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';

import {BOOKING_STATUS} from '../../constants/bookingStatus';
import {formatTimeAgo} from '../../utils/format';
import {prefersReducedMotion} from '../../utils/hooks/motion';
import CategoryIcon from '../CategoryIcon/CategoryIcon';

import css from './LiveFeed.module.less';

/**
 *
 * Usage of LiveFeed
 * <LiveFeed items={recentActivity} />
 *
 * A small card that shows the latest real bookings one by one
 * ("Priya S. booked an Electrician in Indiranagar, 3 h ago").
 * Changes every few seconds, pauses while the mouse is over it.
 *
 */

const ROTATE_MS = 3800;

const VERBS = {
	[BOOKING_STATUS.PENDING]: 'requested',
	[BOOKING_STATUS.ACCEPTED]: 'booked',
	[BOOKING_STATUS.IN_PROGRESS]: 'is getting help from',
	[BOOKING_STATUS.COMPLETED]: 'got work done by',
	[BOOKING_STATUS.REJECTED]: 'requested',
	[BOOKING_STATUS.CANCELLED]: 'requested'
};

const LiveFeed = ({items}) => {
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);

	useEffect(() => {
		if (paused || items.length < 2 || prefersReducedMotion()) {
			return undefined;
		}
		const timer = setInterval(() => setIndex((current) => (current + 1) % items.length), ROTATE_MS);
		return () => clearInterval(timer);
	}, [items.length, paused]);

	const pauseHandler = useCallback(() => setPaused(true), []);
	const resumeHandler = useCallback(() => setPaused(false), []);

	if (items.length === 0) {
		return null;
	}

	const item = items[index % items.length];

	return (
		<div data-testid={'liveFeed'} className={css.feed} onMouseEnter={pauseHandler} onMouseLeave={resumeHandler} aria-live="polite">
			<span className={css.pulse} aria-hidden="true" />
			{/* key makes React re-mount the row, which replays the slide-in animation */}
			<div key={item.id} className={css.row}>
				<span className={css.icon}><CategoryIcon slug={item.categorySlug} size={20} /></span>
				<span className={css.text}>
					<span>{item.customer} {VERBS[item.status]}</span>
					<strong>{item.categoryName} in {item.area}</strong>
					<small>{formatTimeAgo(item.createdAt)}</small>
				</span>
			</div>
		</div>
	);
};

LiveFeed.propTypes = {
	items: PropTypes.arrayOf(PropTypes.shape({
		area: PropTypes.string,
		categorySlug: PropTypes.string,
		categoryName: PropTypes.string,
		createdAt: PropTypes.string,
		customer: PropTypes.string,
		id: PropTypes.string,
		status: PropTypes.string
	})).isRequired
};

export default LiveFeed;
