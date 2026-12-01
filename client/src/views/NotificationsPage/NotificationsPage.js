import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link} from 'react-router-dom';
import {BellOff} from 'lucide-react';

import {fetchNotificationsAction, markNotificationsReadAction} from '../../actions/notificationActions';
import EmptyState from '../../components/EmptyState/EmptyState';
import {formatTimeAgo} from '../../utils/format';

import css from './NotificationsPage.module.less';

/**
 *
 * NotificationsPage
 * Shows all notifications. Unread ones are highlighted, then marked as read
 * after a short moment (so the user can still see which ones are new).
 *
 */

const MARK_READ_DELAY_MS = 1500;

const NotificationsPage = () => {
	const dispatch = useDispatch();
	const notifications = useSelector((state) => state.notifications.list);

	useEffect(() => {
		dispatch(fetchNotificationsAction());
		const timer = setTimeout(() => dispatch(markNotificationsReadAction()), MARK_READ_DELAY_MS);
		return () => clearTimeout(timer);
	}, [dispatch]);

	return (
		<div data-testid={'notificationsPage'} className={`container ${css.page}`}>
			<h1 className={css.title}>Notifications</h1>

			{notifications.length === 0 ? (
				<EmptyState icon={<BellOff />} title="No notifications" message="Updates about your bookings will appear here." />
			) : (
				<ul className={css.list}>
					{notifications.map((item) => (
						<li key={item.id}>
							<Link to={item.link || '#'} className={`${css.item} ${item.isRead ? '' : css.unread}`}>
								<span className={css.dot} aria-hidden="true" />
								<span className={css.text}>
									<strong>{item.title}</strong>
									<span>{item.message}</span>
								</span>
								<span className={css.time}>{formatTimeAgo(item.createdAt)}</span>
							</Link>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};

export default NotificationsPage;
