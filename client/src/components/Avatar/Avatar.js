import PropTypes from 'prop-types';

import {getInitials} from '../../utils/format';

import css from './Avatar.module.less';

/**
 *
 * Usage of Avatar
 * <Avatar name="Ravi Kumar" />                    -> "RK" in a coloured circle
 * <Avatar name="Ravi Kumar" size={96} />
 * <Avatar name="Ravi Kumar" src={user.avatarUrl} /> -> the uploaded photo (initials if empty)
 *
 * The colour is picked from the name, so the same person always gets the same colour.
 *
 */

const COLORS = ['#FFC233', '#5AA9FF', '#FF8A5B', '#B884FF', '#7BD389', '#5BD8D0', '#FF6B6B', '#C99A6B'];

const pickColor = (name = '') => {
	const total = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
	return COLORS[total % COLORS.length];
};

const Avatar = ({name = '', size = 48, src = '', className = ''}) => {
	const style = {width: size, height: size, fontSize: Math.round(size * 0.38), background: pickColor(name)};
	return (
		<span data-testid={'avatar'} className={`${css.avatar} ${className}`} style={style} aria-hidden="true">
			{src ? <img className={css.photo} src={src} alt="" /> : getInitials(name)}
		</span>
	);
};

Avatar.propTypes = {
	className: PropTypes.string,
	name: PropTypes.string,
	size: PropTypes.number,
	src: PropTypes.string
};

export default Avatar;
