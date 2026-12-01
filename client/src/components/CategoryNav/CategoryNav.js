import PropTypes from 'prop-types';

import {useSelector} from 'react-redux';
import {Link} from 'react-router-dom';
import {LayoutGrid} from 'lucide-react';

import {getSearchPath} from '../../constants/routes';
import CategoryIcon from '../CategoryIcon/CategoryIcon';

import css from './CategoryNav.module.less';

/**
 *
 * Usage of CategoryNav
 * <CategoryNav activeSlug="plumber" />
 *
 * A row of pill tabs, one per type of work. Scrolls sideways on phones.
 * activeSlug = '' highlights "All".
 *
 */

const CategoryNav = ({activeSlug = ''}) => {
	const categories = useSelector((state) => state.categories.list);
	const items = [{id: 'all', slug: '', name: 'All'}, ...categories];

	return (
		<nav data-testid={'categoryNav'} className={`hideScrollbar ${css.nav}`} aria-label="Types of work">
			{items.map((item) => (
				<Link key={item.id} to={getSearchPath({category: item.slug})} className={`${css.tab} ${item.slug === activeSlug ? css.active : ''}`} aria-current={item.slug === activeSlug ? 'page' : undefined}>
					<span className={css.icon}>{item.slug ? <CategoryIcon slug={item.slug} size={16} /> : <LayoutGrid size={16} aria-hidden="true" />}</span>
					{item.name}
				</Link>
			))}
		</nav>
	);
};

CategoryNav.propTypes = {
	activeSlug: PropTypes.string
};

export default CategoryNav;
