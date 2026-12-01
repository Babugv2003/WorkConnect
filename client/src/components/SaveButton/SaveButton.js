import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useLocation, useNavigate} from 'react-router-dom';
import {Heart} from 'lucide-react';

import {toggleSavedWorkerAction} from '../../actions/accountActions';
import {ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';

import css from './SaveButton.module.less';

/**
 *
 * Usage of SaveButton
 * <SaveButton worker={worker} />                 -> round heart icon (on cards)
 * <SaveButton worker={worker} variant="label" /> -> heart + Save / Saved (on the profile page)
 *
 * Customers tap it to shortlist a worker. Guests are sent to login first.
 * Hidden for workers and admins.
 *
 */

const SaveButton = ({worker, variant = 'icon'}) => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const location = useLocation();
	const user = useSelector((state) => state.auth.user);
	const [busy, setBusy] = useState(false);
	const isSaved = (user?.savedWorkerIds || []).includes(worker.id);

	const clickHandler = useCallback(async (event) => {
		// The button sits on top of a card link: don't open the card
		event.preventDefault();
		event.stopPropagation();
		if (!user) {
			navigate(ROUTES.LOGIN, {state: {from: location.pathname + location.search}});
			return;
		}
		setBusy(true);
		await dispatch(toggleSavedWorkerAction(worker));
		setBusy(false);
	}, [dispatch, location, navigate, user, worker]);

	if (user && user.role !== ROLES.CUSTOMER) {
		return null;
	}

	const label = isSaved ? `Remove ${worker.name} from saved` : `Save ${worker.name}`;

	return (
		<button
			type="button"
			data-testid={'saveButton'}
			className={`${css.button} ${css[variant]} ${isSaved ? css.saved : ''}`}
			onClick={clickHandler}
			disabled={busy}
			aria-pressed={isSaved}
			aria-label={label}
			title={label}
		>
			<Heart size={18} className={css.heart} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
			{variant === 'label' ? <span>{isSaved ? 'Saved' : 'Save'}</span> : null}
		</button>
	);
};

SaveButton.propTypes = {
	worker: PropTypes.shape({id: PropTypes.string.isRequired, name: PropTypes.string.isRequired}).isRequired,
	variant: PropTypes.oneOf(['icon', 'label'])
};

export default SaveButton;
