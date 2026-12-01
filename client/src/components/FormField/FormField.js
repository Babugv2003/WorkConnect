import PropTypes from 'prop-types';

import {useId} from 'react';

import css from './FormField.module.less';

/**
 *
 * Usage of FormField
 * <FormField label="Phone" name="phone" type="tel" value={form.phone} onChange={changeHandler} error={errors.phone} />
 * <FormField label="City" name="city" type="select" options={[{value: 'Pune', label: 'Pune'}]} ... />
 * <FormField label="About you" name="description" type="textarea" maxLength={400} ... />
 *
 * One component for input, select and textarea, so every form looks the same.
 * onChange receives the normal browser event (use event.target.name / value).
 *
 */

const FormField = ({label, name, type = 'text', value, onChange, error, hint, options = [], placeholder, className = '', ...props}) => {
	const id = useId();
	const errorId = `${id}-error`;
	const sharedProps = {
		id,
		name,
		value,
		onChange,
		placeholder,
		className: `${css.input} ${error ? css.hasError : ''}`,
		'aria-invalid': Boolean(error),
		'aria-describedby': error ? errorId : undefined,
		...props
	};

	let control;
	if (type === 'select') {
		control = (
			<select {...sharedProps}>
				{placeholder ? <option value="">{placeholder}</option> : null}
				{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
			</select>
		);
	} else if (type === 'textarea') {
		control = <textarea rows={4} {...sharedProps} />;
	} else {
		control = <input type={type} {...sharedProps} />;
	}

	return (
		<div data-testid={'formField'} className={`${css.field} ${className}`}>
			<label htmlFor={id} className={css.label}>{label}</label>
			{control}
			{type === 'textarea' && props.maxLength ? <span className={css.counter}>{(value || '').length}/{props.maxLength}</span> : null}
			{error ? <span id={errorId} className={css.error}>{error}</span> : null}
			{!error && hint ? <span className={css.hint}>{hint}</span> : null}
		</div>
	);
};

FormField.propTypes = {
	label: PropTypes.string.isRequired,
	name: PropTypes.string.isRequired,
	onChange: PropTypes.func.isRequired,
	className: PropTypes.string,
	error: PropTypes.string,
	hint: PropTypes.string,
	maxLength: PropTypes.number,
	options: PropTypes.arrayOf(PropTypes.shape({label: PropTypes.string, value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])})),
	placeholder: PropTypes.string,
	type: PropTypes.string,
	value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
};

export default FormField;
