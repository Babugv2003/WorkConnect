import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {CircleAlert, CircleCheck, X} from 'lucide-react';

import {hideToastAction} from '../../actions/uiActions';
import {TOAST_DURATION_MS} from '../../constants/config';

import css from './Toast.module.less';

/**
 *
 * Usage of Toast
 * Put <Toast /> once in App. Show a message from anywhere:
 * dispatch(showToastAction('Saved!'))  or  dispatch(showToastAction('Failed', 'error'))
 *
 */

const ToastItem = ({toast}) => {
	const dispatch = useDispatch();

	const closeHandler = useCallback(() => {
		dispatch(hideToastAction(toast.id));
	}, [dispatch, toast.id]);

	return (
		<div className={`${css.toast} ${css[toast.type]}`} role="status">
			<span className={css.icon}>{toast.type === 'error' ? <CircleAlert size={18} aria-hidden="true" /> : <CircleCheck size={18} aria-hidden="true" />}</span>
			<span className={css.message}>{toast.message}</span>
			<button type="button" className={css.close} onClick={closeHandler} aria-label="Close"><X size={18} aria-hidden="true" /></button>
			<span className={css.timer} style={{animationDuration: `${TOAST_DURATION_MS}ms`}} aria-hidden="true" />
		</div>
	);
};

ToastItem.propTypes = {
	toast: PropTypes.shape({
		id: PropTypes.number,
		message: PropTypes.string,
		type: PropTypes.string
	}).isRequired
};

const Toast = () => {
	const toasts = useSelector((state) => state.ui.toasts);

	return (
		<div data-testid={'toastArea'} className={css.area} aria-live="polite">
			{toasts.map((toast) => <ToastItem key={toast.id} toast={toast} />)}
		</div>
	);
};

export default Toast;
