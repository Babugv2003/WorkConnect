import PropTypes from 'prop-types';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';

import {setProblemAction} from '../../actions/uiActions';
import {HERO_PHOTOS} from '../../constants/photos';
import {getSearchPath} from '../../constants/routes';
import {prefersReducedMotion} from '../../utils/hooks/motion';
import LiveFeed from '../LiveFeed/LiveFeed';
import Photo from '../Photo/Photo';
import SearchBar from '../SearchBar/SearchBar';

import css from './HomeHero.module.less';

/**
 *
 * Usage of HomeHero
 * <HomeHero activity={recentActivity} />
 *
 * Left: headline (the trade name changes every few seconds), big search, popular jobs.
 * Right: photo collage that moves slightly with the mouse, with the bookings feed on top.
 * Bottom: numbers that count up, calculated from real data.
 *
 */

// Popular jobs: tapping one remembers the problem (pre-fills the booking form) and opens search
const POPULAR_JOBS = [
	{text: 'Fan or light not working', label: 'Fan repair', slug: 'electrician'},
	{text: 'Tap leaking', label: 'Leaking tap', slug: 'plumber'},
	{text: 'Yearly AC service', label: 'AC service', slug: 'ac-repair'},
	{text: 'Repaint a room', label: 'Room painting', slug: 'painter'}
];

const TRADES = ['electricians', 'plumbers', 'painters', 'carpenters', 'masons', 'AC technicians'];
const WORD_MS = 2400;

// "Find trusted [electricians] near you": the word slides up and changes
const RotatingWord = () => {
	const [index, setIndex] = useState(0);

	useEffect(() => {
		if (prefersReducedMotion()) {
			return undefined;
		}
		const timer = setInterval(() => setIndex((current) => (current + 1) % TRADES.length), WORD_MS);
		return () => clearInterval(timer);
	}, []);

	return (
		<span className={css.rotating} aria-hidden="true">
			<span key={TRADES[index]} className={css.word}>{TRADES[index]}</span>
		</span>
	);
};

const PopularJob = ({job, onPick}) => {
	const clickHandler = useCallback(() => onPick(job), [job, onPick]);
	return <button type="button" className={css.chip} onClick={clickHandler}>{job.label}</button>;
};

PopularJob.propTypes = {
	job: PropTypes.object,
	onPick: PropTypes.func
};

const HomeHero = ({activity}) => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const city = useSelector((state) => state.ui.city);
	const collageRef = useRef(null);
	const frameRef = useRef(0);

	// Parallax: each photo moves a few pixels with the mouse (desktop only)
	const mouseMoveHandler = useCallback((event) => {
		const collage = collageRef.current;
		if (!collage || prefersReducedMotion()) {
			return;
		}
		const {left, top, width, height} = collage.getBoundingClientRect();
		const x = ((event.clientX - left) / width - 0.5) * 2;
		const y = ((event.clientY - top) / height - 0.5) * 2;
		cancelAnimationFrame(frameRef.current);
		frameRef.current = requestAnimationFrame(() => {
			collage.style.setProperty('--mx', x.toFixed(3));
			collage.style.setProperty('--my', y.toFixed(3));
		});
	}, []);

	const mouseLeaveHandler = useCallback(() => {
		collageRef.current?.style.setProperty('--mx', '0');
		collageRef.current?.style.setProperty('--my', '0');
	}, []);

	useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

	const pickJobHandler = useCallback((job) => {
		dispatch(setProblemAction({categorySlug: job.slug, text: job.text}));
		navigate(getSearchPath({category: job.slug}));
	}, [dispatch, navigate]);

	return (
		<section data-testid={'homeHero'} className={css.hero}>
			<div className={`container ${css.inner}`}>
				<div className={css.text}>
					<h1 className={css.title}>
						<span className="srOnly">Find trusted electricians, plumbers and more near you</span>
						<span aria-hidden="true">Find trusted </span>
						<RotatingWord />
						<span aria-hidden="true"> near you</span>
					</h1>
					<p className={css.lead}>Verified local workers{city ? ` in ${city}` : ''}. Check reviews, compare prices and book a visit in minutes.</p>

					<SearchBar size="large" className={css.search} />

					<div className={css.popular}>
						<span className={css.popularLabel}>Popular:</span>
						{POPULAR_JOBS.map((job) => <PopularJob key={job.label} job={job} onPick={pickJobHandler} />)}
					</div>
				</div>

				<div ref={collageRef} className={css.collage} onMouseMove={mouseMoveHandler} onMouseLeave={mouseLeaveHandler}>
					{HERO_PHOTOS.map((photo, index) => (
						<div key={photo.id} className={`${css.shot} ${css[`shot${index + 1}`]}`}>
							<Photo id={photo.id} alt={photo.alt} sizes="(min-width: 992px) 30vw, 60vw" eager />
						</div>
					))}
					<div className={css.feed}>
						<LiveFeed items={activity} />
					</div>
				</div>
			</div>

		</section>
	);
};

HomeHero.propTypes = {
	activity: PropTypes.array.isRequired
};

export default HomeHero;
