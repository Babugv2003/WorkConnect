import PropTypes from 'prop-types';

import {useCallback} from 'react';

import {SORT_OPTIONS} from '../../constants/workerOptions';

import css from './SearchPage.module.less';

/**
 *
 * Usage of SearchFilters
 * <SearchFilters filters={filters} onChange={setFilters} onReset={resetHandler} />
 *
 * A row of filter chips: Available now, rating, price and sort.
 * filters = {minRating, maxPrice, availableOnly, sort}  (all strings except availableOnly)
 *
 */

const RATING_CHIPS = [
	{value: '4', label: 'Rated 4+'},
	{value: '4.5', label: 'Rated 4.5+'}
];

const PRICE_OPTIONS = [
	{value: '', label: 'Any price'},
	{value: '300', label: 'Up to ₹300'},
	{value: '500', label: 'Up to ₹500'},
	{value: '1000', label: 'Up to ₹1,000'}
];

export const DEFAULT_FILTERS = Object.freeze({minRating: '0', maxPrice: '', availableOnly: false, sort: 'rating'});

const RatingChip = ({chip, isActive, onToggle}) => {
	const clickHandler = useCallback(() => onToggle(chip.value), [chip.value, onToggle]);
	return <button type="button" className={`${css.chip} ${isActive ? css.chipActive : ''}`} onClick={clickHandler} aria-pressed={isActive}>{chip.label}</button>;
};

RatingChip.propTypes = {
	chip: PropTypes.shape({label: PropTypes.string, value: PropTypes.string}),
	isActive: PropTypes.bool,
	onToggle: PropTypes.func
};

const SearchFilters = ({filters, onChange, onReset}) => {
	const isChanged = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

	const availableHandler = useCallback(() => {
		onChange({...filters, availableOnly: !filters.availableOnly});
	}, [filters, onChange]);

	// Tapping the active rating chip again turns it off
	const ratingHandler = useCallback((value) => {
		onChange({...filters, minRating: filters.minRating === value ? '0' : value});
	}, [filters, onChange]);

	const selectHandler = useCallback((event) => {
		onChange({...filters, [event.target.name]: event.target.value});
	}, [filters, onChange]);

	return (
		<div data-testid={'searchFilters'} className={`hideScrollbar ${css.filters}`}>
			<button type="button" className={`${css.chip} ${filters.availableOnly ? css.chipActive : ''}`} onClick={availableHandler} aria-pressed={filters.availableOnly}>
				<span className={css.liveDot} aria-hidden="true" />Available now
			</button>

			{RATING_CHIPS.map((chip) => <RatingChip key={chip.value} chip={chip} isActive={filters.minRating === chip.value} onToggle={ratingHandler} />)}

			<label className={`${css.chip} ${css.selectChip} ${filters.maxPrice ? css.chipActive : ''}`}>
				<span className="srOnly">Price</span>
				<select name="maxPrice" value={filters.maxPrice} onChange={selectHandler}>
					{PRICE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
				</select>
			</label>

			<label className={`${css.chip} ${css.selectChip}`}>
				<span className={css.selectLabel}>Sort:</span>
				<select name="sort" value={filters.sort} onChange={selectHandler}>
					{SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
				</select>
			</label>

			{isChanged ? <button type="button" className={css.clear} onClick={onReset}>Clear filters</button> : null}
		</div>
	);
};

SearchFilters.propTypes = {
	filters: PropTypes.shape({
		availableOnly: PropTypes.bool,
		maxPrice: PropTypes.string,
		minRating: PropTypes.string,
		sort: PropTypes.string
	}).isRequired,
	onChange: PropTypes.func.isRequired,
	onReset: PropTypes.func.isRequired
};

export default SearchFilters;
