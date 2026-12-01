import {Bell, ClipboardList, Heart, House, LayoutDashboard, LogIn, Search, ShieldCheck, User} from 'lucide-react';
import {useSelector} from 'react-redux';
import {NavLink} from 'react-router-dom';

import {ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';

import css from './MobileTabBar.module.less';

/**
 *
 * Usage of MobileTabBar
 * <MobileTabBar />   (once, in App)
 *
 * App-style tab bar fixed to the bottom of the screen on phones only.
 * Tabs change with the role, like the header links.
 *
 */

const TABS_BY_ROLE = {
	guest: [
		{to: ROUTES.HOME, label: 'Home', icon: House},
		{to: ROUTES.SEARCH, label: 'Search', icon: Search},
		{to: ROUTES.LOGIN, label: 'Log in', icon: LogIn}
	],
	[ROLES.CUSTOMER]: [
		{to: ROUTES.HOME, label: 'Home', icon: House},
		{to: ROUTES.SEARCH, label: 'Search', icon: Search},
		{to: ROUTES.MY_BOOKINGS, label: 'Bookings', icon: ClipboardList},
		{to: ROUTES.SAVED, label: 'Saved', icon: Heart},
		{to: ROUTES.ACCOUNT, label: 'Account', icon: User}
	],
	[ROLES.WORKER]: [
		{to: ROUTES.WORKER_DASHBOARD, label: 'Dashboard', icon: LayoutDashboard},
		{to: ROUTES.WORKER_PROFILE, label: 'Profile', icon: User},
		{to: ROUTES.NOTIFICATIONS, label: 'Alerts', icon: Bell},
		{to: ROUTES.ACCOUNT, label: 'Account', icon: ShieldCheck}
	],
	[ROLES.ADMIN]: [
		{to: ROUTES.HOME, label: 'Home', icon: House},
		{to: ROUTES.ADMIN, label: 'Admin', icon: LayoutDashboard},
		{to: ROUTES.ACCOUNT, label: 'Account', icon: User}
	]
};

const tabClass = ({isActive}) => `${css.tab} ${isActive ? css.active : ''}`;

const MobileTabBar = () => {
	const user = useSelector((state) => state.auth.user);
	const tabs = TABS_BY_ROLE[user?.role || 'guest'];

	return (
		<nav data-testid={'mobileTabBar'} className={css.bar} aria-label="Quick links">
			{tabs.map(({to, label, icon: Icon}) => (
				<NavLink key={to} to={to} end={to === ROUTES.HOME} className={tabClass}>
					<Icon size={21} aria-hidden="true" />
					<span>{label}</span>
				</NavLink>
			))}
		</nav>
	);
};

export default MobileTabBar;
