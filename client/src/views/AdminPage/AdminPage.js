import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {CircleAlert, CircleCheck, ClipboardList, HardHat, Users} from 'lucide-react';

import {fetchAdminDashboardAction} from '../../actions/adminActions';
import EmptyState from '../../components/EmptyState/EmptyState';
import Loader from '../../components/Loader/Loader';
import StatCard from '../../components/StatCard/StatCard';
import Tabs from '../../components/Tabs/Tabs';

import AdminBookingsTab from './AdminBookingsTab';
import AdminCategoriesTab from './AdminCategoriesTab';
import AdminUsersTab from './AdminUsersTab';
import AdminWorkersTab from './AdminWorkersTab';
import CategoryIcon from '../../components/CategoryIcon/CategoryIcon';

import css from './AdminPage.module.less';

/**
 *
 * AdminPage
 * Stats at the top, then tabs: Verify workers / Categories / Users / Bookings.
 *
 */

const AdminPage = () => {
	const dispatch = useDispatch();
	const {stats, workers, users, bookings, loading, error} = useSelector((state) => state.admin);
	const [tab, setTab] = useState('workers');

	useEffect(() => {
		dispatch(fetchAdminDashboardAction());
	}, [dispatch]);

	if (loading && !stats) {
		return <Loader text="Loading admin panel..." />;
	}

	if (error) {
		return <div className={`container ${css.page}`}><EmptyState icon={<CircleAlert />} title="Could not load admin data" message={error} /></div>;
	}

	if (!stats) {
		return null;
	}

	const maxCategoryCount = Math.max(1, ...stats.bookingsPerCategory.map((item) => item.count));

	const tabs = [
		{value: 'workers', label: 'Verify workers', count: stats.pendingVerifications},
		{value: 'categories', label: 'Categories'},
		{value: 'users', label: 'Users', count: users.length},
		{value: 'bookings', label: 'Bookings', count: bookings.length}
	];

	return (
		<div data-testid={'adminPage'} className={`container ${css.page}`}>
			<div className={css.head}>
				<h1 className={css.title}>Admin panel</h1>
			</div>

			<div className={css.overview}>
				<div className={css.stats}>
					<StatCard icon={<HardHat size={18} />} label="Workers" value={stats.totalWorkers} tone="yellow" />
					<StatCard icon={<Users size={18} />} label="Customers" value={stats.totalCustomers} tone="blue" />
					<StatCard icon={<ClipboardList size={18} />} label="Bookings" value={stats.totalBookings} tone="purple" />
					<StatCard icon={<CircleCheck size={18} />} label="Completed" value={stats.completedBookings} tone="green" />
				</div>

				<div className={css.chartCard}>
					<h2>Bookings per category</h2>
					<ul className={css.bars}>
						{stats.bookingsPerCategory.map((item) => (
							<li key={item.id} className={css.barRow}>
								<span className={css.barLabel}><CategoryIcon slug={item.slug} size={14} /> {item.name}</span>
								<span className={css.barTrack}>
									<span className={css.barFill} style={{width: `${(item.count / maxCategoryCount) * 100}%`}} />
								</span>
								<span className={css.barValue}>{item.count}</span>
							</li>
						))}
					</ul>
				</div>
			</div>

			<Tabs tabs={tabs} active={tab} onChange={setTab} />

			<div className={css.content}>
				{tab === 'workers' ? <AdminWorkersTab workers={workers} /> : null}
				{tab === 'categories' ? <AdminCategoriesTab /> : null}
				{tab === 'users' ? <AdminUsersTab users={users} /> : null}
				{tab === 'bookings' ? <AdminBookingsTab bookings={bookings} /> : null}
			</div>
		</div>
	);
};

export default AdminPage;
