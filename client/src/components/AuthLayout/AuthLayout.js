import PropTypes from 'prop-types';
import {BadgeCheck, MapPin, MessageCircle} from 'lucide-react';

import {getTradePhoto} from '../../constants/photos';
import Photo from '../Photo/Photo';

import css from './AuthLayout.module.less';

/**
 *
 * Usage of AuthLayout
 * <AuthLayout title="Welcome back" subtitle="Login to continue">
 *     <form>...</form>
 * </AuthLayout>
 *
 * Shared look for Login and Register: a photo side panel + the form.
 *
 */

const HIGHLIGHTS = [
	{icon: <BadgeCheck size={16} />, text: 'Verified workers with real reviews'},
	{icon: <MapPin size={16} />, text: 'Workers from your own area'},
	{icon: <MessageCircle size={16} />, text: 'Call or WhatsApp after they accept'}
];

const BRAND_PHOTO = getTradePhoto('carpenter');

const AuthLayout = ({title, subtitle, children}) => {
	return (
		<div data-testid={'authLayout'} className={`container ${css.page}`}>
			<div className={css.wrapper}>
				<aside className={css.brand} aria-hidden="true">
					<div className={css.brandPhoto}>
						<Photo id={BRAND_PHOTO.cover} alt="" sizes="440px" eager />
					</div>
					<h2 className={css.brandTitle}>Get work done by people you can trust.</h2>
					<ul className={css.highlights}>
						{HIGHLIGHTS.map((item) => <li key={item.text}><span>{item.icon}</span>{item.text}</li>)}
					</ul>
				</aside>

				<section className={css.card}>
					<h1 className={css.title}>{title}</h1>
					{subtitle ? <p className={css.subtitle}>{subtitle}</p> : null}
					{children}
				</section>
			</div>
		</div>
	);
};

AuthLayout.propTypes = {
	title: PropTypes.string.isRequired,
	children: PropTypes.node,
	subtitle: PropTypes.string
};

export default AuthLayout;
