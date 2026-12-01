import PropTypes from 'prop-types';

import {useCallback} from 'react';

import css from './Tabs.module.less';

/**
 *
 * Usage of Tabs
 * <Tabs
 *     tabs={[{value: 'active', label: 'Active', count: 3}, {value: 'done', label: 'Completed'}]}
 *     active={tab}
 *     onChange={setTab}
 * />
 *
 */

const TabButton = ({tab, isActive, onChange}) => {
	const clickHandler = useCallback(() => {
		onChange(tab.value);
	}, [onChange, tab.value]);

	return (
		<button type="button" role="tab" aria-selected={isActive} className={`${css.tab} ${isActive ? css.active : ''}`} onClick={clickHandler}>
			{tab.label}
			{tab.count !== undefined ? <span className={css.count}>{tab.count}</span> : null}
		</button>
	);
};

TabButton.propTypes = {
	isActive: PropTypes.bool,
	onChange: PropTypes.func,
	tab: PropTypes.shape({count: PropTypes.number, label: PropTypes.string, value: PropTypes.string})
};

const Tabs = ({tabs, active, onChange}) => {
	return (
		<div data-testid={'tabs'} className={css.tabs} role="tablist">
			{tabs.map((tab) => <TabButton key={tab.value} tab={tab} isActive={tab.value === active} onChange={onChange} />)}
		</div>
	);
};

Tabs.propTypes = {
	active: PropTypes.string.isRequired,
	onChange: PropTypes.func.isRequired,
	tabs: PropTypes.arrayOf(PropTypes.shape({count: PropTypes.number, label: PropTypes.string, value: PropTypes.string})).isRequired
};

export default Tabs;
