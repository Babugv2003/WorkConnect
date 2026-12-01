import PropTypes from 'prop-types';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link, Navigate, useLocation, useNavigate} from 'react-router-dom';

import {clearAuthErrorAction, loginAction} from '../../actions/authActions';
import AppButton from '../../components/AppButton/AppButton';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
import FormField from '../../components/FormField/FormField';
import {getHomePathForRole, ROUTES} from '../../constants/routes';
import {hasErrors, validateLogin} from '../../utils/validators';

import css from './LoginPage.module.less';

/**
 *
 * LoginPage
 * After login the user goes back to the page they came from,
 * or to their role's home page (worker -> dashboard, admin -> admin panel).
 *
 */

const DEMO_ACCOUNTS = [
	{label: 'Customer', phone: '9111111111', password: 'demo123'},
	{label: 'Worker', phone: '9800000001', password: 'worker123'},
	{label: 'Admin', phone: '9000000000', password: 'admin123'}
];

const DemoButton = ({account, onPick}) => {
	const clickHandler = useCallback(() => onPick(account), [account, onPick]);
	return <button type="button" className={css.demoButton} onClick={clickHandler}>{account.label}</button>;
};

DemoButton.propTypes = {
	account: PropTypes.shape({label: PropTypes.string, password: PropTypes.string, phone: PropTypes.string}),
	onPick: PropTypes.func
};

const LoginPage = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const location = useLocation();
	const {user, loading, error} = useSelector((state) => state.auth);
	const [form, setForm] = useState({phone: '', password: ''});
	const [errors, setErrors] = useState({});
	// true while this page itself is logging in, so the redirect below does not fire too early
	const submittedRef = useRef(false);

	const redirectTo = location.state?.from;

	// Remove an old error when the page opens
	useEffect(() => {
		dispatch(clearAuthErrorAction());
	}, [dispatch]);

	const changeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setForm((previous) => ({...previous, [name]: value}));
		setErrors((previous) => ({...previous, [name]: undefined}));
	}, []);

	const demoPickHandler = useCallback((account) => {
		setForm({phone: account.phone, password: account.password});
		setErrors({});
	}, []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		const validationErrors = validateLogin(form);
		if (hasErrors(validationErrors)) {
			setErrors(validationErrors);
			return;
		}
		submittedRef.current = true;
		const loggedInUser = await dispatch(loginAction(form));
		submittedRef.current = Boolean(loggedInUser);
		if (loggedInUser) {
			navigate(redirectTo || getHomePathForRole(loggedInUser.role), {replace: true});
		}
	}, [dispatch, form, navigate, redirectTo]);

	// Already logged in? No need to see this page.
	if (user && !submittedRef.current) {
		return <Navigate to={redirectTo || getHomePathForRole(user.role)} replace />;
	}

	return (
		<AuthLayout title="Welcome back" subtitle="Login with your mobile number.">
			<form data-testid={'loginPage'} className={css.form} onSubmit={submitHandler} noValidate>
				{error ? <p className={css.error} role="alert">{error}</p> : null}

				<FormField label="Mobile number" name="phone" type="tel" inputMode="numeric" maxLength={10} autoComplete="tel" value={form.phone} onChange={changeHandler} error={errors.phone} placeholder="10-digit number" />
				<FormField label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={changeHandler} error={errors.password} placeholder="Your password" />

				<AppButton type="submit" size="large" fullWidth loading={loading}>Login</AppButton>

				<p className={css.switchText}>New here? <Link to={ROUTES.REGISTER} state={location.state}>Create a free account</Link></p>

				<div className={css.demo}>
					<p>Try a demo account:</p>
					<div className={css.demoButtons}>
						{DEMO_ACCOUNTS.map((account) => <DemoButton key={account.label} account={account} onPick={demoPickHandler} />)}
					</div>
				</div>
			</form>
		</AuthLayout>
	);
};

export default LoginPage;
