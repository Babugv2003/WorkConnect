import PropTypes from 'prop-types';

import css from './Loader.module.less';

/**
 *
 * Usage of Loader
 * <Loader />                      -> spinner with "Loading..."
 * <Loader text="Finding workers" />
 *
 */

const Loader = ({text = 'Loading...'}) => {
	return (
		<div data-testid={'loader'} className={css.loader} role="status">
			<span className={css.spinner} aria-hidden="true" />
			<span className={css.text}>{text}</span>
		</div>
	);
};

Loader.propTypes = {
	text: PropTypes.string
};

export default Loader;
