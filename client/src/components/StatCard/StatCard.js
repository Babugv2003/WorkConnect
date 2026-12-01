import PropTypes from 'prop-types';

import css from './StatCard.module.less';

/**
 *
 * Usage of StatCard
 * <StatCard icon={<Wallet size={18} />} label="Total earnings" value="₹1,86,400" tone="green" />
 *
 */

const StatCard = ({icon, label, value, tone = 'yellow'}) => {
	return (
		<div data-testid={'statCard'} className={`${css.card} ${css[tone]}`}>
			<span className={css.icon} aria-hidden="true">{icon}</span>
			<span className={css.value}>{value}</span>
			<span className={css.label}>{label}</span>
		</div>
	);
};

StatCard.propTypes = {
	label: PropTypes.string.isRequired,
	value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
	icon: PropTypes.node,
	tone: PropTypes.oneOf(['yellow', 'blue', 'green', 'purple', 'orange'])
};

export default StatCard;
