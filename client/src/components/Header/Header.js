import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link, NavLink, useLocation, useNavigate} from 'react-router-dom';
import {Menu, X} from 'lucide-react';

import {logoutAction} from '../../actions/authActions';
import {ROLE_LABELS, ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';
import AppButton from '../AppButton/AppButton';
import Avatar from '../Avatar/Avatar';
import LocationPicker from '../LocationPicker/LocationPicker';
import Logo from '../Logo/Logo';
import NotificationBell from '../NotificationBell/NotificationBell';
import SearchBar from '../SearchBar/SearchBar';

import css from './Header.module.less';

/**
 *
 * Usage of Header
 * <Header />
 *
 * Row 1: logo, city picker, search, links, notifications, account.
 * On phones the search moves to a second row and links go into the menu button.
 *
 */

const LINKS_BY_ROLE = {
	guest: [{to: ROUTES.SEARCH, label: 'Find workers'}],
	[ROLES.CUSTOMER]: [{to: ROUTES.SEARCH, label: 'Find workers'}, {to: ROUTES.MY_BOOKINGS, label: 'My bookings'}, {to: ROUTES.SAVED, label: 'Saved'}],
	[ROLES.WORKER]: [{to: ROUTES.WORKER_DASHBOARD, label: 'Dashboard'}, {to: ROUTES.WORKER_PROFILE, label: 'My profile'}],
	[ROLES.ADMIN]: [{to: ROUTES.ADMIN, label: 'Admin panel'}, {to: ROUTES.SEARCH, label: 'Find workers'}]
};

const navLinkClass = ({isActive}) => `${css.navLink} ${isActive ? css.active : ''}`;

const Header = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const location = useLocation();
	const user = useSelector((state) => state.auth.user);
	const [menuOpen, setMenuOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);

	const links = LINKS_BY_ROLE[user?.role || 'guest'];

	// Close the mobile menu after moving to another page
	useEffect(() => {
		setMenuOpen(false);
	}, [location.pathname]);

	// Show a soft shadow under the header once the page is scrolled
	useEffect(() => {
		const scrollHandler = () => setScrolled(window.scrollY > 8);
		scrollHandler();
		window.addEventListener('scroll', scrollHandler, {passive: true});
		return () => window.removeEventListener('scroll', scrollHandler);
	}, []);

	const toggleMenuHandler = useCallback(() => setMenuOpen((open) => !open), []);

	const logoutHandler = useCallback(() => {
		dispatch(logoutAction());
		navigate(ROUTES.HOME);
	}, [dispatch, navigate]);

	return (
		<header data-testid={'header'} className={`${css.header} ${scrolled ? css.scrolled : ''}`}>
			<div className={`container ${css.inner}`}>
				<Link to={ROUTES.HOME} className={css.logo} aria-label="WorkConnect home">
					<Logo />
				</Link>

				<span className={css.divider} aria-hidden="true" />
				<LocationPicker />

				<SearchBar className={css.search} />

				<nav className={`${css.nav} ${menuOpen ? css.navOpen : ''}`} aria-label="Main">
					{links.map((link) => <NavLink key={link.to} to={link.to} className={navLinkClass}>{link.label}</NavLink>)}

					{user ? (
						<div className={css.userArea}>
							<Link to={ROUTES.ACCOUNT} className={css.userChip} title="My account">
								<Avatar name={user.name} src={user.avatarUrl} size={32} />
								<span className={css.userText}>
									<strong>{user.name.split(' ')[0]}</strong>
									<small>{ROLE_LABELS[user.role]}</small>
								</span>
							</Link>
							<AppButton variant="secondary" size="small" onClick={logoutHandler}>Logout</AppButton>
						</div>
					) : (
						<div className={css.userArea}>
							<NavLink to={ROUTES.LOGIN} className={navLinkClass}>Log in</NavLink>
							<AppButton to={ROUTES.REGISTER} size="small">Sign up</AppButton>
						</div>
					)}
				</nav>

				<div className={css.actions}>
					{user ? (
						<NotificationBell />
					) : null}
					<button type="button" className={css.menuButton} onClick={toggleMenuHandler} aria-expanded={menuOpen} aria-label="Menu">
						{menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
					</button>
				</div>
			</div>

			<div className={`container ${css.mobileSearch}`}>
				<SearchBar />
			</div>
		</header>
	);
};

export default Header;
