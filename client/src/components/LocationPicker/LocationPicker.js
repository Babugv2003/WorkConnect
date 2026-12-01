import PropTypes from 'prop-types';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Check, ChevronDown, MapPin} from 'lucide-react';

import {setCityAction} from '../../actions/uiActions';
import {CITIES} from '../../constants/workerOptions';

import css from './LocationPicker.module.less';

/**
 *
 * Usage of LocationPicker
 * <LocationPicker />
 *
 * Shows the selected city in the header. Clicking opens a small list of cities.
 * The choice is saved in Redux (state.ui.city) and remembered after refresh.
 *
 */

const ALL_CITIES = '';

const CityOption = ({city, isSelected, onPick}) => {
	const clickHandler = useCallback(() => onPick(city), [city, onPick]);
	return (
		<li>
			<button type="button" role="option" aria-selected={isSelected} className={`${css.option} ${isSelected ? css.selected : ''}`} onClick={clickHandler}>
				{city || 'All cities'}
				{isSelected ? <Check size={16} aria-hidden="true" /> : null}
			</button>
		</li>
	);
};

CityOption.propTypes = {
	city: PropTypes.string,
	isSelected: PropTypes.bool,
	onPick: PropTypes.func
};

const LocationPicker = () => {
	const dispatch = useDispatch();
	const city = useSelector((state) => state.ui.city);
	const [open, setOpen] = useState(false);
	const wrapperRef = useRef(null);

	// Close when clicking anywhere outside the picker
	useEffect(() => {
		if (!open) {
			return undefined;
		}
		const outsideClickHandler = (event) => {
			if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
				setOpen(false);
			}
		};
		document.addEventListener('mousedown', outsideClickHandler);
		return () => document.removeEventListener('mousedown', outsideClickHandler);
	}, [open]);

	const toggleHandler = useCallback(() => setOpen((value) => !value), []);

	const pickHandler = useCallback((value) => {
		dispatch(setCityAction(value));
		setOpen(false);
	}, [dispatch]);

	return (
		<div data-testid={'locationPicker'} className={css.picker} ref={wrapperRef}>
			<button type="button" className={css.trigger} onClick={toggleHandler} aria-haspopup="listbox" aria-expanded={open} aria-label="Select city">
				<MapPin size={18} className={css.pin} aria-hidden="true" />
				<span className={css.text}>
					<strong>{city || 'All cities'}</strong>
					<small>Change location</small>
				</span>
				<ChevronDown size={16} className={css.chevron} aria-hidden="true" />
			</button>

			{open ? (
				<ul className={css.menu} role="listbox">
					{[ALL_CITIES, ...CITIES].map((item) => <CityOption key={item || 'all'} city={item} isSelected={item === city} onPick={pickHandler} />)}
				</ul>
			) : null}
		</div>
	);
};

export default LocationPicker;
