import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {Search} from 'lucide-react';

import {getSearchPath} from '../../constants/routes';
import {useTypingText} from '../../utils/hooks/useTypingText';
import AppButton from '../AppButton/AppButton';

import css from './SearchBar.module.less';

/**
 *
 * Usage of SearchBar
 * <SearchBar />               -> small, in the header
 * <SearchBar size="large" />  -> big, in the Home hero, with a Search button
 *                                and example searches that type themselves
 *
 * Type a name or a skill ("tap leak", "Ravi", "painter") and press Enter.
 * Opens the search page with ?q=... (the selected category is kept).
 *
 */

const EXAMPLES = ['fan not working', 'tap leaking', 'wall painting', 'AC service', 'new wardrobe', 'deep cleaning'];

const SearchBar = ({size = 'small', className = ''}) => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const urlText = searchParams.get('q') || '';
	const [text, setText] = useState(urlText);
	const [isFocused, setIsFocused] = useState(false);
	const isLarge = size === 'large';

	// Only animate the big box, and only while it is empty and not being typed in
	const typedExample = useTypingText(EXAMPLES, isLarge && !isFocused && !text);
	const placeholder = isLarge ? `Try “${typedExample}”` : 'Search for electricians, plumbers, painters...';

	// Keep the box in sync with the URL (e.g. browser back button)
	useEffect(() => {
		setText(urlText);
	}, [urlText]);

	const changeHandler = useCallback((event) => setText(event.target.value), []);
	const focusHandler = useCallback(() => setIsFocused(true), []);
	const blurHandler = useCallback(() => setIsFocused(false), []);

	const submitHandler = useCallback((event) => {
		event.preventDefault();
		navigate(getSearchPath({category: searchParams.get('category') || '', q: text.trim()}));
	}, [navigate, searchParams, text]);

	return (
		<form data-testid={'searchBar'} className={`${css.searchBar} ${isLarge ? css.large : ''} ${className}`} onSubmit={submitHandler} role="search">
			<Search size={18} className={css.icon} aria-hidden="true" />
			<input
				className={css.input}
				value={text}
				onChange={changeHandler}
				onFocus={focusHandler}
				onBlur={blurHandler}
				placeholder={placeholder}
				aria-label="Search workers by name or problem"
			/>
			{isLarge ? <AppButton type="submit" size="large" className={css.button}>Search</AppButton> : <button type="submit" className="srOnly">Search</button>}
		</form>
	);
};

SearchBar.propTypes = {
	className: PropTypes.string,
	size: PropTypes.oneOf(['small', 'large'])
};

export default SearchBar;
