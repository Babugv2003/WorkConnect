import PropTypes from 'prop-types';
import {Inbox} from 'lucide-react';

import css from './EmptyState.module.less';

/**
 *
 * Usage of EmptyState
 * <EmptyState icon={<Inbox />} title="No bookings yet" message="Book a worker to see it here." action={<AppButton to="/search">Find workers</AppButton>} />
 *
 */

const EmptyState = ({icon = <Inbox />, title, message, action}) => {
	return (
		<div data-testid={'emptyState'} className={css.empty}>
			<span className={css.icon} aria-hidden="true">{icon}</span>
			<h3 className={css.title}>{title}</h3>
			{message ? <p className={css.message}>{message}</p> : null}
			{action ? <div className={css.action}>{action}</div> : null}
		</div>
	);
};

EmptyState.propTypes = {
	action: PropTypes.node,
	icon: PropTypes.node,
	message: PropTypes.string,
	title: PropTypes.string.isRequired
};

export default EmptyState;
