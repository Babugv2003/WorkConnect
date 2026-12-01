import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Route, Routes, useLocation} from 'react-router-dom';

import {fetchCategoriesAction} from '../actions/categoryActions';
import {fetchNotificationsAction} from '../actions/notificationActions';
import BackToTop from '../components/BackToTop/BackToTop';
import Footer from '../components/Footer/Footer';
import Header from '../components/Header/Header';
import withRole from '../components/hoc/withRole';
import MobileTabBar from '../components/MobileTabBar/MobileTabBar';
import Toast from '../components/Toast/Toast';
import {ROLES} from '../constants/roles';
import {ROUTES} from '../constants/routes';
import AccountPage from '../views/AccountPage/AccountPage';
import AdminPage from '../views/AdminPage/AdminPage';
import BookingDetailsPage from '../views/BookingDetailsPage/BookingDetailsPage';
import HelpPage from '../views/HelpPage/HelpPage';
import HomePage from '../views/HomePage/HomePage';
import LoginPage from '../views/LoginPage/LoginPage';
import MyBookingsPage from '../views/MyBookingsPage/MyBookingsPage';
import NotFoundPage from '../views/NotFoundPage/NotFoundPage';
import NotificationsPage from '../views/NotificationsPage/NotificationsPage';
import RegisterPage from '../views/RegisterPage/RegisterPage';
import SavedPage from '../views/SavedPage/SavedPage';
import SearchPage from '../views/SearchPage/SearchPage';
import WorkerDashboardPage from '../views/WorkerDashboardPage/WorkerDashboardPage';
import WorkerDetailsPage from '../views/WorkerDetailsPage/WorkerDetailsPage';
import WorkerProfilePage from '../views/WorkerProfilePage/WorkerProfilePage';

import css from './App.module.less';

/**
 *
 * App
 * Layout (Header, page, Footer, Toast, phone tab bar) + all routes.
 * The page fades in on every route change (key = path).
 * Protected pages are wrapped with withRole(Page, [allowed roles]).
 *
 */

const CustomerBookings = withRole(MyBookingsPage, [ROLES.CUSTOMER]);
const WorkerDashboard = withRole(WorkerDashboardPage, [ROLES.WORKER]);
const WorkerProfile = withRole(WorkerProfilePage, [ROLES.WORKER]);
const AdminPanel = withRole(AdminPage, [ROLES.ADMIN]);
const Notifications = withRole(NotificationsPage);
const Account = withRole(AccountPage);
const SavedWorkers = withRole(SavedPage, [ROLES.CUSTOMER]);
const BookingDetails = withRole(BookingDetailsPage);

const App = () => {
	const dispatch = useDispatch();
	const {pathname} = useLocation();
	const user = useSelector((state) => state.auth.user);

	// Categories are needed on almost every page
	useEffect(() => {
		dispatch(fetchCategoriesAction());
	}, [dispatch]);

	// New page -> start at the top (unless the link points to a #section), and refresh the notification count
	useEffect(() => {
		if (!window.location.hash) {
			window.scrollTo(0, 0);
		}
		if (user) {
			dispatch(fetchNotificationsAction());
		}
	}, [dispatch, pathname, user]);

	return (
		<div data-testid={'app'} className={css.app}>
			<Header />
			<main key={pathname} className={css.main}>
				<Routes>
					<Route path={ROUTES.HOME} element={<HomePage />} />
					<Route path={ROUTES.SEARCH} element={<SearchPage />} />
					<Route path={ROUTES.WORKER_DETAILS} element={<WorkerDetailsPage />} />
					<Route path={ROUTES.LOGIN} element={<LoginPage />} />
					<Route path={ROUTES.REGISTER} element={<RegisterPage />} />
					<Route path={ROUTES.MY_BOOKINGS} element={<CustomerBookings />} />
					<Route path={ROUTES.BOOKING_DETAILS} element={<BookingDetails />} />
					<Route path={ROUTES.HELP} element={<HelpPage />} />
					<Route path={ROUTES.NOTIFICATIONS} element={<Notifications />} />
					<Route path={ROUTES.ACCOUNT} element={<Account />} />
					<Route path={ROUTES.SAVED} element={<SavedWorkers />} />
					<Route path={ROUTES.WORKER_DASHBOARD} element={<WorkerDashboard />} />
					<Route path={ROUTES.WORKER_PROFILE} element={<WorkerProfile />} />
					<Route path={ROUTES.ADMIN} element={<AdminPanel />} />
					<Route path="*" element={<NotFoundPage />} />
				</Routes>
			</main>
			<Footer />
			<Toast />
			<BackToTop />
			<MobileTabBar />
		</div>
	);
};

export default App;
