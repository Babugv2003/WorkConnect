import {useCallback, useId, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Camera} from 'lucide-react';

import {removeAvatarAction, uploadAvatarAction} from '../../actions/accountActions';
import {ACCEPTED_TYPES} from '../../utils/image';
import AppButton from '../AppButton/AppButton';
import Avatar from '../Avatar/Avatar';

import css from './AvatarUploader.module.less';

/**
 *
 * Usage of AvatarUploader
 * <AvatarUploader />
 *
 * Shows the logged-in user's photo with "Change photo" and "Remove" buttons.
 * The photo is cropped to a square and shrunk before saving.
 *
 */

const AvatarUploader = () => {
	const dispatch = useDispatch();
	const user = useSelector((state) => state.auth.user);
	const inputId = useId();
	const [busy, setBusy] = useState(false);

	const fileHandler = useCallback(async (event) => {
		const [file] = event.target.files;
		event.target.value = '';
		if (!file) {
			return;
		}
		setBusy(true);
		await dispatch(uploadAvatarAction(file));
		setBusy(false);
	}, [dispatch]);

	const removeHandler = useCallback(async () => {
		setBusy(true);
		await dispatch(removeAvatarAction());
		setBusy(false);
	}, [dispatch]);

	return (
		<div data-testid={'avatarUploader'} className={css.uploader}>
			<div className={`${css.preview} ${busy ? css.busy : ''}`}>
				<Avatar name={user.name} src={user.avatarUrl} size={96} />
				{busy ? <span className={css.spinner} aria-hidden="true" /> : null}
			</div>

			<div className={css.actions}>
				<p className={css.help}>A clear photo of your face builds trust. Square photos look best.</p>
				<div className={css.buttons}>
					<label htmlFor={inputId} className={`${css.change} ${busy ? css.disabled : ''}`}>
						<input id={inputId} type="file" accept={ACCEPTED_TYPES.join(',')} onChange={fileHandler} disabled={busy} className="srOnly" />
						<Camera size={16} aria-hidden="true" /> {user.avatarUrl ? 'Change photo' : 'Upload photo'}
					</label>
					{user.avatarUrl ? <AppButton variant="ghost" size="small" onClick={removeHandler} disabled={busy}>Remove</AppButton> : null}
				</div>
			</div>
		</div>
	);
};

export default AvatarUploader;
