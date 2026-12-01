import PropTypes from 'prop-types';

import {Link} from 'react-router-dom';

import css from './AppButton.module.less';

/**
 *
 * Usage of AppButton
 * <AppButton onClick={saveHandler}>Save</AppButton>
 * <AppButton variant="ink" size="large" to="/search">Find workers</AppButton>
 * <AppButton loading>Saving</AppButton>
 *
 * If "to" is given, it renders a router Link. If "href" is given, a normal <a>.
 *
 */

const AppButton = ({children, variant = 'primary', size = 'medium', icon, loading = false, fullWidth = false, to, href, type = 'button', disabled = false, className = '', ...props}) => {
	const classes = [css.button, css[variant], css[size], fullWidth ? css.fullWidth : '', loading ? css.loading : '', className].filter(Boolean).join(' ');

	const content = (
		<>
			{loading ? <span className={css.spinner} aria-hidden="true" /> : null}
			{!loading && icon ? <span className={css.icon} aria-hidden="true">{icon}</span> : null}
			<span>{children}</span>
		</>
	);

	if (to) {
		return <Link data-testid={'appButtonLink'} to={to} className={classes} {...props}>{content}</Link>;
	}
	if (href) {
		return <a data-testid={'appButtonAnchor'} href={href} className={classes} target="_blank" rel="noreferrer" {...props}>{content}</a>;
	}
	return <button data-testid={'appButton'} type={type} className={classes} disabled={disabled || loading} {...props}>{content}</button>;
};

AppButton.propTypes = {
	children: PropTypes.node,
	className: PropTypes.string,
	disabled: PropTypes.bool,
	fullWidth: PropTypes.bool,
	href: PropTypes.string,
	icon: PropTypes.node,
	loading: PropTypes.bool,
	size: PropTypes.oneOf(['small', 'medium', 'large']),
	to: PropTypes.string,
	type: PropTypes.oneOf(['button', 'submit', 'reset']),
	variant: PropTypes.oneOf(['primary', 'secondary', 'ink', 'ghost', 'danger', 'success'])
};

export default AppButton;
