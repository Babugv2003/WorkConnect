import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {CircleAlert, SearchX} from 'lucide-react';

import {searchWorkersAction} from '../../actions/workerActions';
import AppButton from '../../components/AppButton/AppButton';
import CategoryNav from '../../components/CategoryNav/CategoryNav';
import EmptyState from '../../components/EmptyState/EmptyState';
import WorkerCard from '../../components/WorkerCard/WorkerCard';
import WorkerCardSkeleton from '../../components/WorkerCardSkeleton/WorkerCardSkeleton';
import {getSearchPath} from '../../constants/routes';

import SearchFilters, {DEFAULT_FILTERS} from './SearchFilters';

import css from './SearchPage.module.less';

/**
 *
 * SearchPage
 * - Category and search text live in the URL: /search?category=plumber&q=tap
 * - City comes from the header location picker
 * - Other filters (rating, price, sort...) live in local state
 *
 */

const SearchPage = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const {searchResults, searchLoading, searchError} = useSelector((state) => state.workers);
	const categories = useSelector((state) => state.categories.list);
	const city = useSelector((state) => state.ui.city);
	const [filters, setFilters] = useState(DEFAULT_FILTERS);

	const category = searchParams.get('category') || '';
	const q = searchParams.get('q') || '';
	const categoryInfo = categories.find((item) => item.slug === category);

	// Search again whenever the URL, the city or a filter changes
	useEffect(() => {
		dispatch(searchWorkersAction({category, city, q, ...filters}));
	}, [dispatch, category, city, q, filters]);

	const resetHandler = useCallback(() => setFilters(DEFAULT_FILTERS), []);

	const clearAllHandler = useCallback(() => {
		setFilters(DEFAULT_FILTERS);
		navigate(getSearchPath());
	}, [navigate]);

	const heading = q ? `Results for “${q}”` : `${categoryInfo ? categoryInfo.name : 'All workers'} ${city ? `in ${city}` : 'near you'}`;

	let results;
	if (searchLoading && searchResults.length === 0) {
		results = <div className={css.grid}><WorkerCardSkeleton count={6} /></div>;
	} else if (searchError) {
		results = <EmptyState icon={<CircleAlert />} title="Something went wrong" message={searchError} />;
	} else if (searchResults.length === 0) {
		results = <EmptyState icon={<SearchX />} title="No workers found" message="Try another city from the top menu, or remove some filters." action={<AppButton onClick={clearAllHandler}>Clear search</AppButton>} />;
	} else {
		results = (
			<div className={`${css.grid} ${searchLoading ? css.refreshing : ''}`}>
				{searchResults.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}
			</div>
		);
	}

	return (
		<div data-testid={'searchPage'} className={`container ${css.page}`}>
			<CategoryNav activeSlug={category} />

			<div className={css.head}>
				<h1 className={css.title}>{heading}</h1>
				<p className={css.count}>{searchLoading ? 'Searching...' : `${searchResults.length} worker${searchResults.length === 1 ? '' : 's'} found`}</p>
			</div>

			<SearchFilters filters={filters} onChange={setFilters} onReset={resetHandler} />

			<section className={css.results} aria-live="polite">{results}</section>
		</div>
	);
};

export default SearchPage;
