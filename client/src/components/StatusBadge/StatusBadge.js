import PropTypes from 'prop-types';

import {BOOKING_STATUS_LABELS} from '../../constants/bookingStatus';
import {capitalize} from '../../utils/format';

import css from './StatusBadge.module.less';

/**
 *
 * Usage of StatusBadge
 * <StatusBadge status="pending" />      -> yellow "Pending"
 * <StatusBadge status="approved" />     -> green "Approved" (worker verification)
 *
 */

const TONES = {
	pending: 'yellow',
	accepted: 'blue',
	in_progress: 'purple',
	completed: 'green',
	approved: 'green',
	available: 'green',
	rejected: 'red',
	cancelled: 'red',
	blocked: 'red',
	busy: 'gray',
	active: 'green'
};

const StatusBadge = ({status}) => {
	const label = BOOKING_STATUS_LABELS[status] || capitalize(status);
	return <span data-testid={'statusBadge'} className={`${css.badge} ${css[TONES[status] || 'gray']}`}><span className={css.dot} />{label}</span>;
};

StatusBadge.propTypes = {
	status: PropTypes.string.isRequired
};

export default StatusBadge;
