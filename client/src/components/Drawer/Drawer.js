import PropTypes from 'prop-types';

import {useCallback, useEffect, useRef} from 'react';
import {X} from 'lucide-react';

import css from './Drawer.module.less';

/**
 *
 * Usage of Drawer
 * <Drawer open={isOpen} title="Electrician" onClose={closeHandler} header={<img ... />}>
 *     ...content...
 * </Drawer>
 *
 * Desktop: slides in from the right. Phone: slides up from the bottom.
 * Closes on the close button, on Escape, or when clicking the dark area outside.
 * "header" is optional content shown at the very top (e.g. a photo).
 *
 */

const Drawer = ({open, title, onClose, header, children}) => {
	const panelRef = useRef(null);

	useEffect(() => {
		if (!open) {
			return undefined;
		}
		const keyHandler = (event) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		document.addEventListener('keydown', keyHandler);
		document.body.style.overflow = 'hidden';
		// Move keyboard focus into the drawer
		panelRef.current?.focus();
		return () => {
			document.removeEventListener('keydown', keyHandler);
			document.body.style.overflow = '';
		};
	}, [open, onClose]);

	const backdropHandler = useCallback((event) => {
		if (event.target === event.currentTarget) {
			onClose();
		}
	}, [onClose]);

	if (!open) {
		return null;
	}

	return (
		<div data-testid={'drawer'} className={css.backdrop} onMouseDown={backdropHandler}>
			<div ref={panelRef} className={css.panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
				{header ? <div className={css.header}>{header}</div> : null}
				<button type="button" className={css.close} onClick={onClose} aria-label="Close"><X size={18} aria-hidden="true" /></button>
				<div className={css.body}>{children}</div>
			</div>
		</div>
	);
};

Drawer.propTypes = {
	onClose: PropTypes.func.isRequired,
	open: PropTypes.bool.isRequired,
	title: PropTypes.string.isRequired,
	children: PropTypes.node,
	header: PropTypes.node
};

export default Drawer;
