import {useEffect, useRef, useState} from 'react';

/**
 *
 * Usage of useInView
 * const [ref, isInView] = useInView();
 * <div ref={ref}>{isInView ? 'I am on screen' : ''}</div>
 *
 * Becomes true once, the first time the element scrolls into view.
 *
 */

export const useInView = (threshold = 0.3) => {
	const ref = useRef(null);
	const [isInView, setIsInView] = useState(false);

	useEffect(() => {
		const element = ref.current;
		if (!element || isInView) {
			return undefined;
		}
		// Old browsers / test environment: just show it
		if (typeof IntersectionObserver === 'undefined') {
			setIsInView(true);
			return undefined;
		}
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setIsInView(true);
				observer.disconnect();
			}
		}, {threshold});
		observer.observe(element);
		return () => observer.disconnect();
	}, [isInView, threshold]);

	return [ref, isInView];
};

export default useInView;
