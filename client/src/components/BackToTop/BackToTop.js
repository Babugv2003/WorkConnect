import {useCallback, useEffect, useState} from 'react';

import {ArrowUp} from 'lucide-react';

import css from './BackToTop.module.less';

/**
 *
 * Usage of BackToTop
 * <BackToTop />   (once, in App)
 *
 * A round button that appears after scrolling down a bit and takes you back up.
 *
 */

const SHOW_AFTER_PX = 700;

const BackToTop = () => {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const scrollHandler = () => setVisible(window.scrollY > SHOW_AFTER_PX);
		scrollHandler();
		window.addEventListener('scroll', scrollHandler, {passive: true});
		return () => window.removeEventListener('scroll', scrollHandler);
	}, []);

	const clickHandler = useCallback(() => {
		window.scrollTo({top: 0, behavior: 'smooth'});
	}, []);

	return (
		<button type="button" data-testid={'backToTop'} className={`${css.button} ${visible ? css.visible : ''}`} onClick={clickHandler} aria-label="Back to top" tabIndex={visible ? 0 : -1}>
			<ArrowUp size={20} aria-hidden="true" />
		</button>
	);
};

export default BackToTop;
