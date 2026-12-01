import PropTypes from 'prop-types';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Link, Navigate, useLocation, useNavigate} from 'react-router-dom';
import {HardHat, House} from 'lucide-react';

import {clearAuthErrorAction, registerAction} from '../../actions/authActions';
import AppButton from '../../components/AppButton/AppButton';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
import FormField from '../../components/FormField/FormField';
import {ROLES} from '../../constants/roles';
import {getHomePathForRole, ROUTES} from '../../constants/routes';
import {hasErrors, validateRegister} from '../../utils/validators';

import css from './RegisterPage.module.less';

/**
 *
 * RegisterPage
 * First the user picks: "I need a worker" (customer) or "I am a worker".
 * New workers go straight to their profile page to fill in their details.
 *
 */

const ROLE_CHOICES = [
	{value: ROLES.CUSTOMER, icon: <House size={22} />, title: 'I need a worker', text: 'Find and book workers'},
	{value: ROLES.WORKER, icon: <HardHat size={22} />, title: 'I am a worker', text: 'Get customers near me'}
];

const RoleChoice = ({choice, isSelected, onSelect}) => {
	const clickHandler = useCallback(() => onSelect(choice.value), [choice.value, onSelect]);
	return (
		<button type="button" className={`${css.roleCard} ${isSelected ? css.roleSelected : ''}`} onClick={clickHandler} aria-pressed={isSelected}>
			<span className={css.roleIcon} aria-hidden="true">{choice.icon}</span>
			<strong>{choice.title}</strong>
			<span className={css.roleText}>{choice.text}</span>
		</button>
	);
};

RoleChoice.propTypes = {
	choice: PropTypes.shape({icon: PropTypes.node, text: PropTypes.string, title: PropTypes.string, value: PropTypes.string}),
	isSelected: PropTypes.bool,
	onSelect: PropTypes.func
};

const RegisterPage = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const location = useLocation();
	const {user, loading, error} = useSelector((state) => state.auth);
	const [form, setForm] = useState({role: ROLES.CUSTOMER, name: '', phone: '', password: '', confirmPassword: ''});
	const [errors, setErrors] = useState({});
	// true while this page itself is logging in, so the redirect below does not fire too early
	const submittedRef = useRef(false);

	useEffect(() => {
		dispatch(clearAuthErrorAction());
	}, [dispatch]);

	const changeHandler = useCallback((event) => {
		const {name, value} = event.target;
		setForm((previous) => ({...previous, [name]: value}));
		setErrors((previous) => ({...previous, [name]: undefined}));
	}, []);

	const roleHandler = useCallback((role) => {
		setForm((previous) => ({...previous, role}));
	}, []);

	const submitHandler = useCallback(async (event) => {
		event.preventDefault();
		const validationErrors = validateRegister(form);
		if (hasErrors(validationErrors)) {
			setErrors(validationErrors);
			return;
		}
		submittedRef.current = true;
		const newUser = await dispatch(registerAction({name: form.name, phone: form.phone, password: form.password, role: form.role}));
		submittedRef.current = Boolean(newUser);
		if (newUser) {
			const nextPath = newUser.role === ROLES.WORKER ? ROUTES.WORKER_PROFILE : location.state?.from || ROUTES.HOME;
			navigate(nextPath, {replace: true});
		}
	}, [dispatch, form, location.state, navigate]);

	if (user && !submittedRef.current) {
		return <Navigate to={getHomePathForRole(user.role)} replace />;
	}

	return (
		<AuthLayout title="Create your account" subtitle="It is free and takes less than a minute.">
			<form data-testid={'registerPage'} className={css.form} onSubmit={submitHandler} noValidate>
				<div className={css.roles}>
					{ROLE_CHOICES.map((choice) => <RoleChoice key={choice.value} choice={choice} isSelected={form.role === choice.value} onSelect={roleHandler} />)}
				</div>

				{error ? <p className={css.error} role="alert">{error}</p> : null}

				<FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={changeHandler} error={errors.name} placeholder="e.g. Ravi Kumar" />
				<FormField label="Mobile number" name="phone" type="tel" inputMode="numeric" maxLength={10} autoComplete="tel" value={form.phone} onChange={changeHandler} error={errors.phone} placeholder="10-digit number" />
				<div className={css.row}>
					<FormField label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={changeHandler} error={errors.password} placeholder="Min 6 characters" />
					<FormField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={changeHandler} error={errors.confirmPassword} placeholder="Type again" />
				</div>

				<AppButton type="submit" size="large" fullWidth loading={loading}>
					{form.role === ROLES.WORKER ? 'Create worker account' : 'Create account'}
				</AppButton>

				<p className={css.switchText}>Already have an account? <Link to={ROUTES.LOGIN} state={location.state}>Login</Link></p>
			</form>
		</AuthLayout>
	);
};

export default RegisterPage;
