import PropTypes from 'prop-types';

import css from './SuccessCheck.module.less';

/**
 *
 * Usage of SuccessCheck
 * <SuccessCheck />            -> green circle and tick that draw themselves once
 * <SuccessCheck size={56} />
 *
 * Shown right after something important worked (e.g. booking request sent).
 *
 */

const SuccessCheck = ({size = 48}) => (
	<svg data-testid={'successCheck'} className={css.check} width={size} height={size} viewBox="0 0 52 52" aria-hidden="true">
		<circle className={css.circle} cx="26" cy="26" r="24" />
		<path className={css.tick} d="M15 27 l7 7 l15 -16" />
	</svg>
);

SuccessCheck.propTypes = {
	size: PropTypes.number
};

export default SuccessCheck;
