import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {useDispatch} from 'react-redux';

import {setUserBlockedAction} from '../../actions/adminActions';
import AppButton from '../../components/AppButton/AppButton';
import Avatar from '../../components/Avatar/Avatar';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import {ROLE_LABELS} from '../../constants/roles';

import css from './AdminPage.module.less';

/**
 *
 * Usage of AdminUsersTab
 * <AdminUsersTab users={users} />
 *
 * Admin can block fake or abusive accounts. Blocked users cannot log in
 * and blocked workers disappear from search.
 *
 */

const UserRow = ({user, onToggleBlock}) => {
	const toggleHandler = useCallback(() => onToggleBlock(user), [onToggleBlock, user]);
	return (
		<tr>
			<td>
				<span className={css.userCell}>
					<Avatar name={user.name} src={user.avatarUrl} size={32} />
					<strong>{user.name}</strong>
				</span>
			</td>
			<td>{ROLE_LABELS[user.role]}</td>
			<td>{user.phone}</td>
			<td>{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
			<td><StatusBadge status={user.isBlocked ? 'blocked' : 'active'} /></td>
			<td>
				<AppButton variant={user.isBlocked ? 'secondary' : 'danger'} size="small" onClick={toggleHandler}>
					{user.isBlocked ? 'Unblock' : 'Block'}
				</AppButton>
			</td>
		</tr>
	);
};

UserRow.propTypes = {
	onToggleBlock: PropTypes.func.isRequired,
	user: PropTypes.object.isRequired
};

const AdminUsersTab = ({users}) => {
	const dispatch = useDispatch();

	const toggleBlockHandler = useCallback((user) => {
		dispatch(setUserBlockedAction(user.id, !user.isBlocked));
	}, [dispatch]);

	return (
		<div data-testid={'adminUsersTab'} className={css.tableWrap}>
			<table className={css.table}>
				<thead>
					<tr>
						<th>Name</th>
						<th>Role</th>
						<th>Phone</th>
						<th>Joined</th>
						<th>Status</th>
						<th>Action</th>
					</tr>
				</thead>
				<tbody>
					{users.map((user) => <UserRow key={user.id} user={user} onToggleBlock={toggleBlockHandler} />)}
				</tbody>
			</table>
		</div>
	);
};

AdminUsersTab.propTypes = {
	users: PropTypes.array.isRequired
};

export default AdminUsersTab;
