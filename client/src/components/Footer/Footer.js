import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link} from 'react-router-dom';

import {setCityAction} from '../../actions/uiActions';
import {COMMON_PROBLEMS} from '../../constants/commonProblems';
import {getSearchPath, ROUTES} from '../../constants/routes';
import {CITIES} from '../../constants/workerOptions';

import Logo from '../Logo/Logo';

import css from './Footer.module.less';

/**
 *
 * Usage of Footer
 * <Footer />
 *
 * "Popular searches" links pick a trade + city (the city is set in the header picker).
 *
 */

// Each trade paired with a city, e.g. "Plumbers in Pune"
const buildPopularSearches = (categories) => COMMON_PROBLEMS
	.filter((item) => categories.some((category) => category.slug === item.categorySlug))
	.map((item, index) => ({slug: item.categorySlug, city: CITIES[index % CITIES.length], label: item.tradePlural}));

const PopularLink = ({item, onPick}) => {
	const clickHandler = useCallback(() => onPick(item.city), [item.city, onPick]);
	const label = `${item.label.charAt(0).toUpperCase()}${item.label.slice(1)} in ${item.city}`;
	return <Link to={getSearchPath({category: item.slug})} onClick={clickHandler}>{label}</Link>;
};

PopularLink.propTypes = {
	item: PropTypes.object.isRequired,
	onPick: PropTypes.func.isRequired
};

const Footer = () => {
	const dispatch = useDispatch();
	const categories = useSelector((state) => state.categories.list);
	const popular = buildPopularSearches(categories);

	const pickCityHandler = useCallback((city) => dispatch(setCityAction(city)), [dispatch]);

	return (
		<footer data-testid={'footer'} className={css.footer}>
			<div className={`container ${css.inner}`}>
				<div className={css.brand}>
					<Link to={ROUTES.HOME} className={css.logo} aria-label="WorkConnect home"><Logo /></Link>
					<p className={css.tagline}>Trusted local workers, one tap away. Electricians, plumbers, masons, painters and more.</p>
				</div>

				<div className={css.columns}>
					<div>
						<p className={css.heading}>Customers</p>
						<Link to={ROUTES.SEARCH}>Find workers</Link>
						<Link to={ROUTES.MY_BOOKINGS}>My bookings</Link>
						<Link to={ROUTES.NOTIFICATIONS}>Notifications</Link>
					</div>
					<div>
						<p className={css.heading}>Workers</p>
						<Link to={ROUTES.REGISTER}>Join as a worker</Link>
						<Link to={ROUTES.WORKER_DASHBOARD}>Dashboard</Link>
						<Link to={ROUTES.WORKER_PROFILE}>Edit profile</Link>
					</div>
					<div>
						<p className={css.heading}>Help</p>
						<Link to={ROUTES.HELP}>Help and FAQ</Link>
						<Link to={`${ROUTES.HELP}#payments`}>Payments</Link>
						<a href="mailto:support@workconnect.in">Contact us</a>
					</div>
				</div>
			</div>
			{popular.length > 0 ? (
				<div className={`container ${css.popular}`}>
					<p className={css.heading}>Popular searches</p>
					<div className={css.popularLinks}>
						{popular.map((item) => <PopularLink key={item.slug} item={item} onPick={pickCityHandler} />)}
					</div>
				</div>
			) : null}
			<div className={`container ${css.bottom}`}>
				<p>© {new Date().getFullYear()} WorkConnect. All rights reserved.</p>
				<p>Photos from <a href="https://www.pexels.com" target="_blank" rel="noreferrer">Pexels</a>. Made in India.</p>
			</div>
		</footer>
	);
};

export default Footer;
