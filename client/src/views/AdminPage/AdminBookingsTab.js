import PropTypes from 'prop-types';

import StatusBadge from '../../components/StatusBadge/StatusBadge';
import {formatAmount, formatDate} from '../../utils/format';
import CategoryIcon from '../../components/CategoryIcon/CategoryIcon';

import css from './AdminPage.module.less';

/**
 *
 * Usage of AdminBookingsTab
 * <AdminBookingsTab bookings={bookings} />
 *
 * Read-only list of all bookings on the platform.
 *
 */

const AdminBookingsTab = ({bookings}) => {
	return (
		<div data-testid={'adminBookingsTab'} className={css.tableWrap}>
			<table className={css.table}>
				<thead>
					<tr>
						<th>Work</th>
						<th>Customer</th>
						<th>Worker</th>
						<th>Date</th>
						<th>Amount</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{bookings.map((booking) => (
						<tr key={booking.id}>
							<td><span className={css.workCell}><CategoryIcon slug={booking.categorySlug} size={16} /> {booking.categoryName}</span></td>
							<td>{booking.customerName}</td>
							<td>{booking.workerName}</td>
							<td>{formatDate(booking.scheduledDate)}</td>
							<td>{formatAmount(booking.amount)}</td>
							<td><StatusBadge status={booking.status} /></td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

AdminBookingsTab.propTypes = {
	bookings: PropTypes.array.isRequired
};

export default AdminBookingsTab;
