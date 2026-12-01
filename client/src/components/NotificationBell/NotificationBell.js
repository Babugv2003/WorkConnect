import {useCallback, useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link, useLocation} from 'react-router-dom';
import {Bell} from 'lucide-react';

import {markNotificationsReadAction} from '../../actions/notificationActions';
import {ROUTES} from '../../constants/routes';
import {formatTimeAgo} from '../../utils/format';

import css from './NotificationBell.module.less';

/**
 *
 * Usage of NotificationBell
 * <NotificationBell />
 *
 * Bell with the unread count. Clicking it opens a small panel with the latest
 * notifications, so you don't have to leave the page to check them.
 * Closes on outside click, Escape, or when you move to another page.
 *
 */

const PREVIEW_COUNT = 5;

const NotificationBell = () => {
	const dispatch = useDispatch();
	const {pathname} = useLocation();
	const list = useSelector((state) => state.notifications.list);
	const [open, setOpen] = useState(false);
	const wrapRef = useRef(null);

	const unreadCount = list.filter((item) => !item.isRead).length;
	const latest = list.slice(0, PREVIEW_COUNT);

	useEffect(() => {
		setOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!open) {
			return undefined;
		}
		const outsideClickHandler = (event) => {
			if (wrapRef.current && !wrapRef.current.contains(event.target)) {
				setOpen(false);
			}
		};
		const keyHandler = (event) => {
			if (event.key === 'Escape') {
				setOpen(false);
			}
		};
		document.addEventListener('mousedown', outsideClickHandler);
		document.addEventListener('keydown', keyHandler);
		return () => {
			document.removeEventListener('mousedown', outsideClickHandler);
			document.removeEventListener('keydown', keyHandler);
		};
	}, [open]);

	const toggleHandler = useCallback(() => setOpen((current) => !current), []);

	const markReadHandler = useCallback(() => {
		dispatch(markNotificationsReadAction());
	}, [dispatch]);

	return (
		<div data-testid={'notificationBell'} ref={wrapRef} className={css.wrap}>
			<button type="button" className={css.bell} onClick={toggleHandler} aria-expanded={open} aria-haspopup="true" aria-label={`Notifications, ${unreadCount} unread`}>
				<Bell size={18} aria-hidden="true" />
				{unreadCount > 0 ? <span className={css.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span> : null}
			</button>

			{open ? (
				<div className={css.panel} role="dialog" aria-label="Latest notifications">
					<div className={css.panelHead}>
						<strong>Notifications</strong>
						{unreadCount > 0 ? <button type="button" className={css.textButton} onClick={markReadHandler}>Mark all read</button> : null}
					</div>

					{latest.length === 0 ? <p className={css.empty}>Nothing yet. Updates about your bookings show up here.</p> : (
						<ul className={css.list}>
							{latest.map((item) => (
								<li key={item.id}>
									<Link to={item.link || ROUTES.NOTIFICATIONS} className={`${css.item} ${item.isRead ? '' : css.unread}`}>
										<span className={css.itemTitle}>{item.title}</span>
										<span className={css.itemText}>{item.message}</span>
										<span className={css.itemTime}>{formatTimeAgo(item.createdAt)}</span>
									</Link>
								</li>
							))}
						</ul>
					)}

					<Link to={ROUTES.NOTIFICATIONS} className={css.seeAll}>See all notifications</Link>
				</div>
			) : null}
		</div>
	);
};

export {NotificationBell};

export default NotificationBell;
