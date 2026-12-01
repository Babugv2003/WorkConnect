import {useCallback, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {changePasswordAction, updateMyAccountAction} from '../../actions/accountActions';
import AppButton from '../../components/AppButton/AppButton';
import AvatarUploader from '../../components/AvatarUploader/AvatarUploader';
import FormField from '../../components/FormField/FormField';
import {ROLE_LABELS} from '../../constants/roles';
import {hasErrors} from '../../utils/validators';

import css from './AccountPage.module.less';

/**
 *
 * AccountPage (every role)
 * Profile photo, name + email, and change password.
 * The phone number is the login, so it can't be changed here.
 *
 */

const EMPTY_PASSWORDS = {currentPassword: '', newPassword: '', confirmPassword: ''};

const validatePasswords = ({currentPassword, newPassword, confirmPassword}) => {
	const errors = {};
	if (!currentPassword) {
		errors.currentPassword = 'Enter your current password';
	}
	if (newPassword.length < 6) {
		errors.newPassword = 'At least 6 characters';
	}
	if (newPassword !== confirmPassword) {
		errors.confirmPassword = 'Passwords do not match';
	}
	return errors;
};

const AccountPage = () => {
	const dispatch = useDispatch();
	const user = useSelector((state) => state.auth.user);
	const [details, setDetails] = useState({name: user.name, email: user.email || ''});
	const [savingDetails, setSavingDetails] = useState(false);
	const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
	const [passwordErrors, setPasswordErrors] = useState({});
	const [savingPassword, setSavingPassword] = useState(false);

	const detailsChangeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setDetails((previous) => ({...previous, [name]: value}));
	}, []);

	const passwordChangeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setPasswords((previous) => ({...previous, [name]: value}));
		setPasswordErrors((previous) => ({...previous, [name]: undefined}));
	}, []);

	const detailsSubmitHandler = useCallback(async (event) => {
		event.preventDefault();
		setSavingDetails(true);
		await dispatch(updateMyAccountAction(details));
		setSavingDetails(false);
	}, [details, dispatch]);

	const passwordSubmitHandler = useCallback(async (event) => {
		event.preventDefault();
		const errors = validatePasswords(passwords);
		if (hasErrors(errors)) {
			setPasswordErrors(errors);
			return;
		}
		setSavingPassword(true);
		const changed = await dispatch(changePasswordAction(passwords));
		setSavingPassword(false);
		if (changed) {
			setPasswords(EMPTY_PASSWORDS);
		}
	}, [dispatch, passwords]);

	const detailsChanged = details.name !== user.name || details.email !== (user.email || '');

	return (
		<div data-testid={'accountPage'} className={`container ${css.page}`}>
			<h1 className={css.title}>My account</h1>
			<p className={css.subtitle}>{ROLE_LABELS[user.role]} account, mobile {user.phone}</p>

			<div className={css.sections}>
				<section className={css.section}>
					<h2>Profile photo</h2>
					<AvatarUploader />
				</section>

				<form className={css.section} onSubmit={detailsSubmitHandler}>
					<h2>Your details</h2>
					<FormField label="Full name" name="name" value={details.name} onChange={detailsChangeHandler} autoComplete="name" />
					<FormField label="Email (optional)" name="email" type="email" value={details.email} onChange={detailsChangeHandler} autoComplete="email" hint="Used for booking receipts later" />
					<div className={css.actions}>
						<AppButton type="submit" loading={savingDetails} disabled={!detailsChanged}>Save details</AppButton>
					</div>
				</form>

				<form className={css.section} onSubmit={passwordSubmitHandler} noValidate>
					<h2>Change password</h2>
					<FormField label="Current password" name="currentPassword" type="password" value={passwords.currentPassword} onChange={passwordChangeHandler} error={passwordErrors.currentPassword} autoComplete="current-password" />
					<div className={css.row}>
						<FormField label="New password" name="newPassword" type="password" value={passwords.newPassword} onChange={passwordChangeHandler} error={passwordErrors.newPassword} autoComplete="new-password" />
						<FormField label="Confirm new password" name="confirmPassword" type="password" value={passwords.confirmPassword} onChange={passwordChangeHandler} error={passwordErrors.confirmPassword} autoComplete="new-password" />
					</div>
					<div className={css.actions}>
						<AppButton type="submit" variant="ink" loading={savingPassword}>Change password</AppButton>
					</div>
				</form>
			</div>
		</div>
	);
};

export default AccountPage;
