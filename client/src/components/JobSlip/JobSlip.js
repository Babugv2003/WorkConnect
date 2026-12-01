import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link} from 'react-router-dom';

import {setProblemAction} from '../../actions/uiActions';
import {getSearchPath, getWorkerDetailsPath} from '../../constants/routes';
import {formatPrice} from '../../utils/format';
import AppButton from '../AppButton/AppButton';
import Avatar from '../Avatar/Avatar';
import CategoryIcon from '../CategoryIcon/CategoryIcon';

import css from './JobSlip.module.less';

/**
 *
 * Usage of JobSlip
 * <JobSlip spot={problemsForTrade} categories={categories} workers={workersInCity} city="Pune" />
 *
 * Content of the category panel (drawer):
 * the common problems for this trade, the best workers nearby, and a button to see all.
 * The problem the customer picks is remembered and pre-fills the booking form.
 *
 */

const MAX_PREVIEW = 3;

const ProblemChip = ({text, isSelected, onPick}) => {
	const clickHandler = useCallback(() => onPick(text), [onPick, text]);
	return <button type="button" className={`${css.problem} ${isSelected ? css.problemSelected : ''}`} onClick={clickHandler} aria-pressed={isSelected}>{text}</button>;
};

ProblemChip.propTypes = {
	isSelected: PropTypes.bool,
	onPick: PropTypes.func,
	text: PropTypes.string
};

const JobSlip = ({spot, categories, workers, city}) => {
	const dispatch = useDispatch();
	const problem = useSelector((state) => state.ui.problem);
	const category = categories.find((item) => item.slug === spot.categorySlug);

	const pickProblemHandler = useCallback((text) => {
		dispatch(setProblemAction({categorySlug: spot.categorySlug, text}));
	}, [dispatch, spot]);

	const tradeWorkers = workers.filter((worker) => worker.categories.some((item) => item.slug === spot.categorySlug));
	const place = city ? `in ${city}` : 'across all cities';
	const selectedText = problem?.categorySlug === spot.categorySlug ? problem.text : '';

	return (
		<div data-testid={'jobSlip'} className={css.slip}>
			<div className={css.slipHead}>
				<span className={css.slipIcon}><CategoryIcon slug={spot.categorySlug} size={22} /></span>
				<div>
					<h2 className={css.slipTitle}>{spot.question}</h2>
					<p className={css.slipText}>Verified {spot.tradePlural} near you can sort this out.</p>
				</div>
			</div>

			{spot.problems.length > 0 ? (
				<fieldset className={css.problems}>
					<legend>What is the problem?</legend>
					{spot.problems.map((text) => <ProblemChip key={text} text={text} isSelected={text === selectedText} onPick={pickProblemHandler} />)}
				</fieldset>
			) : null}

			<div className={css.nearby}>
				<p className={css.nearbyCount}>
					{tradeWorkers.length === 0 ? `No ${spot.tradePlural} ${place} yet` : `${tradeWorkers.length} ${tradeWorkers.length === 1 ? spot.trade : spot.tradePlural} ${place}`}
				</p>
				{tradeWorkers.length > 0 ? (
					<ul className={css.nearbyList}>
						{tradeWorkers.slice(0, MAX_PREVIEW).map((worker) => (
							<li key={worker.id}>
								<Link to={getWorkerDetailsPath(worker.id)} className={css.nearbyWorker}>
									<Avatar name={worker.name} src={worker.avatarUrl} size={36} />
									<span className={css.nearbyName}>
										<strong>{worker.name}</strong>
										<small>{worker.area}, {worker.ratingAvg ? `${worker.ratingAvg.toFixed(1)} rating` : 'new'}</small>
									</span>
									<span className={css.nearbyPrice}>{formatPrice(worker.priceAmount, worker.priceType)}</span>
								</Link>
							</li>
						))}
					</ul>
				) : <p className={css.slipText}>Choose “All cities” from the location menu at the top.</p>}
			</div>

			<AppButton to={getSearchPath({category: spot.categorySlug})} size="large" fullWidth disabled={!category}>
				See all {spot.tradePlural}
			</AppButton>
		</div>
	);
};

JobSlip.propTypes = {
	categories: PropTypes.array.isRequired,
	spot: PropTypes.shape({
		categorySlug: PropTypes.string.isRequired,
		problems: PropTypes.arrayOf(PropTypes.string).isRequired,
		question: PropTypes.string.isRequired,
		trade: PropTypes.string.isRequired,
		tradePlural: PropTypes.string.isRequired
	}).isRequired,
	workers: PropTypes.array.isRequired,
	city: PropTypes.string
};

export default JobSlip;
