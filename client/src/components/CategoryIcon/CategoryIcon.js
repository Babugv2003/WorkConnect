import PropTypes from 'prop-types';

import {AirVent, BrickWall, Flame, Hammer, PaintRoller, SprayCan, Wrench, Zap} from 'lucide-react';

/**
 *
 * Usage of CategoryIcon
 * <CategoryIcon slug="electrician" />          -> lightning icon
 * <CategoryIcon slug="plumber" size={20} />
 *
 * One icon per type of work. New categories added by the admin get the wrench.
 *
 */

const ICONS = {
	electrician: Zap,
	plumber: Wrench,
	mason: BrickWall,
	carpenter: Hammer,
	painter: PaintRoller,
	welder: Flame,
	'ac-repair': AirVent,
	cleaner: SprayCan
};

const CategoryIcon = ({slug, size = 18, strokeWidth = 2, className = ''}) => {
	const Icon = ICONS[slug] || Wrench;
	return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
};

CategoryIcon.propTypes = {
	className: PropTypes.string,
	size: PropTypes.number,
	slug: PropTypes.string,
	strokeWidth: PropTypes.number
};

export default CategoryIcon;
