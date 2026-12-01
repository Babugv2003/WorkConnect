import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';
import {useSelector} from 'react-redux';

import {COMMON_PROBLEMS} from '../../constants/commonProblems';
import {getTradePhoto} from '../../constants/photos';
import {formatPrice} from '../../utils/format';
import Drawer from '../Drawer/Drawer';
import JobSlip from '../JobSlip/JobSlip';
import Photo from '../Photo/Photo';
import Reveal from '../Reveal/Reveal';
import CategoryIcon from '../CategoryIcon/CategoryIcon';

import css from './CategoryGrid.module.less';

/**
 *
 * Usage of CategoryGrid
 * <CategoryGrid workers={workersInCity} />
 *
 * One photo card per type of work. Tapping a card opens a drawer where the
 * customer picks the problem and sees the best workers nearby.
 *
 */

// Categories added by the admin have no ready-made problems, so build a simple one
const getSpotForCategory = (category) => COMMON_PROBLEMS.find((spot) => spot.categorySlug === category.slug) || {
	id: category.slug,
	categorySlug: category.slug,
	question: `Need a ${category.name.toLowerCase()}?`,
	trade: category.name.toLowerCase(),
	tradePlural: `${category.name.toLowerCase()} workers`,
	problems: []
};

const CategoryTile = ({category, workers, onOpen}) => {
	const clickHandler = useCallback(() => onOpen(category), [category, onOpen]);
	const photo = getTradePhoto(category.slug);
	const tradeWorkers = workers.filter((worker) => worker.categoryIds.includes(category.id));
	const cheapest = tradeWorkers.reduce((lowest, worker) => (!lowest || worker.priceAmount < lowest.priceAmount ? worker : lowest), null);

	return (
		<button type="button" data-testid={'categoryTile'} className={css.tile} onClick={clickHandler}>
			<span className={css.media}>
				<Photo id={photo?.cover} alt={photo?.alt || category.name} tone={category.color} fallbackIcon={<CategoryIcon slug={category.slug} size={40} />} sizes="(min-width: 992px) 25vw, 50vw" />
			</span>
			<span className={css.caption}>
				<span className={css.name}>{category.name}</span>
				<span className={css.meta}>
					{tradeWorkers.length > 0 ? `${tradeWorkers.length} nearby, from ${formatPrice(cheapest.priceAmount, cheapest.priceType)}` : 'Coming soon here'}
				</span>
			</span>
		</button>
	);
};

CategoryTile.propTypes = {
	category: PropTypes.object.isRequired,
	onOpen: PropTypes.func.isRequired,
	workers: PropTypes.array.isRequired
};

const CategoryGrid = ({workers}) => {
	const categories = useSelector((state) => state.categories.list);
	const city = useSelector((state) => state.ui.city);
	const [openCategory, setOpenCategory] = useState(null);

	const closeHandler = useCallback(() => setOpenCategory(null), []);

	const photo = openCategory ? getTradePhoto(openCategory.slug) : null;

	return (
		<section data-testid={'categoryGrid'}>
			<h2 className={css.title}>Our services</h2>
			<Reveal className={css.grid}>
				{categories.map((category) => <CategoryTile key={category.id} category={category} workers={workers} onOpen={setOpenCategory} />)}
			</Reveal>

			<Drawer
				open={Boolean(openCategory)}
				title={openCategory?.name || ''}
				onClose={closeHandler}
				header={openCategory ? <Photo id={photo?.cover} alt={photo?.alt || openCategory.name} tone={openCategory.color} fallbackIcon={<CategoryIcon slug={openCategory.slug} size={40} />} sizes="440px" eager /> : null}
			>
				{openCategory ? <JobSlip spot={getSpotForCategory(openCategory)} categories={categories} workers={workers} city={city} /> : null}
			</Drawer>
		</section>
	);
};

CategoryGrid.propTypes = {
	workers: PropTypes.array.isRequired
};

export default CategoryGrid;
