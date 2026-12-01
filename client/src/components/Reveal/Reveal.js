import PropTypes from 'prop-types';

import {useInView} from '../../utils/hooks/useInView';

import css from './Reveal.module.less';

/**
 *
 * Usage of Reveal
 * <Reveal className={css.grid}>
 *     {items.map(...)}     // each direct child slides in, one after another
 * </Reveal>
 *
 * The children appear the first time this block scrolls into view.
 * Use it on a few lists only (not every section), so the motion stays special.
 *
 */

const Reveal = ({as: Tag = 'div', className = '', step = 70, children}) => {
	const [ref, isInView] = useInView(0.15);
	return (
		<Tag ref={ref} className={`${css.reveal} ${isInView ? css.visible : ''} ${className}`} style={{'--step': `${step}ms`}}>
			{children}
		</Tag>
	);
};

Reveal.propTypes = {
	as: PropTypes.elementType,
	children: PropTypes.node,
	className: PropTypes.string,
	step: PropTypes.number
};

export default Reveal;
