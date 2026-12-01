import PropTypes from 'prop-types';

import css from './Logo.module.less';

/**
 *
 * Usage of Logo
 * <Logo />                 -> mark + "WorkConnect"
 * <Logo showText={false} /> -> mark only
 *
 * The mark is a "W" with a small roof above it: work done at home.
 * Same drawing as public/favicon.svg.
 *
 */

const Logo = ({showText = true, size = 32}) => (
	<span data-testid={'logo'} className={css.logo}>
		<svg className={css.mark} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
			<rect width="32" height="32" rx="8" className={css.tile} />
			<path d="M10 11 L16 6.5 L22 11" className={css.roof} />
			<path d="M7 14 L11 24 L16 16.5 L21 24 L25 14" className={css.letter} />
		</svg>
		{showText ? (
			<span className={css.text}>
				<span className={css.work}>Work</span>Connect
			</span>
		) : null}
	</span>
);

Logo.propTypes = {
	showText: PropTypes.bool,
	size: PropTypes.number
};

export {Logo};

export default Logo;
