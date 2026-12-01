import PropTypes from 'prop-types';

import {useCallback, useEffect} from 'react';
import {X} from 'lucide-react';

import css from './Modal.module.less';

/**
 *
 * Usage of Modal
 * <Modal open={isOpen} title="Rate your worker" onClose={closeHandler}>
 *     ...content...
 * </Modal>
 *
 * Closes on the close button, on the Escape key, or when clicking outside the box.
 *
 */

const Modal = ({open, title, onClose, children}) => {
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
		return () => {
			document.removeEventListener('keydown', keyHandler);
			document.body.style.overflow = '';
		};
	}, [open, onClose]);

	const backdropClickHandler = useCallback((event) => {
		if (event.target === event.currentTarget) {
			onClose();
		}
	}, [onClose]);

	if (!open) {
		return null;
	}

	return (
		<div data-testid={'modal'} className={css.backdrop} onMouseDown={backdropClickHandler}>
			<div className={css.box} role="dialog" aria-modal="true" aria-label={title}>
				<div className={css.head}>
					<h2 className={css.title}>{title}</h2>
					<button type="button" className={css.close} onClick={onClose} aria-label="Close"><X size={18} aria-hidden="true" /></button>
				</div>
				<div className={css.content}>{children}</div>
			</div>
		</div>
	);
};

Modal.propTypes = {
	onClose: PropTypes.func.isRequired,
	open: PropTypes.bool.isRequired,
	title: PropTypes.string.isRequired,
	children: PropTypes.node
};

export default Modal;
