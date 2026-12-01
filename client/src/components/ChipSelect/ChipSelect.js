import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {Check} from 'lucide-react';

import css from './ChipSelect.module.less';

/**
 *
 * Usage of ChipSelect
 * <ChipSelect
 *     label="Languages you speak"
 *     options={[{value: 'Hindi', label: 'Hindi'}]}
 *     selected={form.languages}
 *     onChange={(languages) => setForm({...form, languages})}
 * />
 *
 * Tap chips to select many values. Good on phones (big touch targets).
 *
 */

const Chip = ({option, isSelected, onToggle}) => {
	const clickHandler = useCallback(() => {
		onToggle(option.value);
	}, [onToggle, option.value]);

	return (
		<button type="button" className={`${css.chip} ${isSelected ? css.selected : ''}`} onClick={clickHandler} aria-pressed={isSelected}>
			{option.icon ? <span className={css.optionIcon}>{option.icon}</span> : null}
			{option.label}
			{isSelected ? <Check size={14} className={css.check} aria-hidden="true" /> : null}
		</button>
	);
};

Chip.propTypes = {
	isSelected: PropTypes.bool,
	onToggle: PropTypes.func,
	option: PropTypes.shape({icon: PropTypes.node, label: PropTypes.string, value: PropTypes.string})
};

const ChipSelect = ({label, options, selected = [], onChange, error}) => {
	const toggleHandler = useCallback((value) => {
		const next = selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
		onChange(next);
	}, [onChange, selected]);

	return (
		<fieldset data-testid={'chipSelect'} className={css.group}>
			<legend className={css.label}>{label}</legend>
			<div className={css.chips}>
				{options.map((option) => <Chip key={option.value} option={option} isSelected={selected.includes(option.value)} onToggle={toggleHandler} />)}
			</div>
			{error ? <span className={css.error}>{error}</span> : null}
		</fieldset>
	);
};

ChipSelect.propTypes = {
	label: PropTypes.string.isRequired,
	onChange: PropTypes.func.isRequired,
	options: PropTypes.arrayOf(PropTypes.shape({icon: PropTypes.node, label: PropTypes.string, value: PropTypes.string})).isRequired,
	error: PropTypes.string,
	selected: PropTypes.arrayOf(PropTypes.string)
};

export default ChipSelect;
