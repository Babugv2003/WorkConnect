import PropTypes from 'prop-types';

import {useCallback, useEffect} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';

import css from './Lightbox.module.less';

/**
 *
 * Usage of Lightbox
 * <Lightbox
 *     images={[{src: 'https://...', caption: 'Kitchen wiring'}]}
 *     index={openIndex}               // null = closed
 *     onChange={setOpenIndex}         // set to null to close
 * />
 *
 * Full-screen photo viewer. Arrow buttons or the left/right keys move between photos, Esc closes.
 *
 */

const Lightbox = ({images, index, onChange}) => {
	const isOpen = index !== null && index !== undefined && images.length > 0;
	const total = images.length;

	const closeHandler = useCallback(() => onChange(null), [onChange]);
	const previousHandler = useCallback(() => onChange((index - 1 + total) % total), [index, onChange, total]);
	const nextHandler = useCallback(() => onChange((index + 1) % total), [index, onChange, total]);

	useEffect(() => {
		if (!isOpen) {
			return undefined;
		}
		const keyHandler = (event) => {
			if (event.key === 'Escape') {
				closeHandler();
			} else if (event.key === 'ArrowLeft' && total > 1) {
				previousHandler();
			} else if (event.key === 'ArrowRight' && total > 1) {
				nextHandler();
			}
		};
		document.addEventListener('keydown', keyHandler);
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', keyHandler);
			document.body.style.overflow = '';
		};
	}, [closeHandler, isOpen, nextHandler, previousHandler, total]);

	const backdropHandler = useCallback((event) => {
		if (event.target === event.currentTarget) {
			closeHandler();
		}
	}, [closeHandler]);

	if (!isOpen) {
		return null;
	}

	const image = images[index];

	return (
		<div data-testid={'lightbox'} className={css.lightbox} role="dialog" aria-modal="true" aria-label="Photo viewer" onMouseDown={backdropHandler}>
			<button type="button" className={css.close} onClick={closeHandler} aria-label="Close"><X size={18} aria-hidden="true" /></button>

			<figure key={image.src} className={css.figure}>
				<img src={image.src} alt={image.caption || `Photo ${index + 1}`} />
				<figcaption>
					{image.caption ? <span>{image.caption}</span> : null}
					<span className={css.counter}>{index + 1} / {total}</span>
				</figcaption>
			</figure>

			{total > 1 ? (
				<>
					<button type="button" className={`${css.arrow} ${css.previous}`} onClick={previousHandler} aria-label="Previous photo"><ChevronLeft size={26} aria-hidden="true" /></button>
					<button type="button" className={`${css.arrow} ${css.next}`} onClick={nextHandler} aria-label="Next photo"><ChevronRight size={26} aria-hidden="true" /></button>
				</>
			) : null}
		</div>
	);
};

Lightbox.propTypes = {
	images: PropTypes.arrayOf(PropTypes.shape({caption: PropTypes.string, src: PropTypes.string.isRequired})).isRequired,
	onChange: PropTypes.func.isRequired,
	index: PropTypes.number
};

export default Lightbox;
