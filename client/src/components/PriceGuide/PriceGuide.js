import PropTypes from 'prop-types';

import {Link} from 'react-router-dom';

import {PRICE_GUIDE} from '../../constants/priceGuide';
import {getSearchPath} from '../../constants/routes';
import {formatAmount} from '../../utils/format';

import css from './PriceGuide.module.less';

/**
 *
 * Usage of PriceGuide
 * <PriceGuide />
 *
 * A rate card of common jobs, like the price list painted on a shop wall.
 * Each line opens the search for that job.
 *
 */

const PriceLine = ({item}) => (
	<li>
		<Link to={getSearchPath({category: item.slug, q: item.q})} className={css.line}>
			<span className={css.job}>{item.job}</span>
			<span className={css.leader} aria-hidden="true" />
			<span className={css.price}>{formatAmount(item.from)} to {formatAmount(item.to)}</span>
		</Link>
	</li>
);

PriceLine.propTypes = {
	item: PropTypes.shape({
		from: PropTypes.number,
		job: PropTypes.string,
		q: PropTypes.string,
		slug: PropTypes.string,
		to: PropTypes.number
	}).isRequired
};

const PriceGuide = () => (
	<section data-testid={'priceGuide'} className={css.wrap} aria-labelledby="price-guide-title">
		<div className={css.intro}>
			<h2 id="price-guide-title" className={css.title}>What small jobs usually cost</h2>
			<p className={css.text}>Labour only, parts are extra. Every worker shows their own rate, and you pay after the job, so there are no surprises.</p>
		</div>
		<ul className={css.card}>
			{PRICE_GUIDE.map((item) => <PriceLine key={item.job} item={item} />)}
		</ul>
	</section>
);

export {PriceGuide};

export default PriceGuide;
