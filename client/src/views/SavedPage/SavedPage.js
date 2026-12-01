import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Heart} from 'lucide-react';

import {fetchSavedWorkersAction} from '../../actions/accountActions';
import AppButton from '../../components/AppButton/AppButton';
import EmptyState from '../../components/EmptyState/EmptyState';
import WorkerCard from '../../components/WorkerCard/WorkerCard';
import WorkerCardSkeleton from '../../components/WorkerCardSkeleton/WorkerCardSkeleton';
import {ROUTES} from '../../constants/routes';

import css from './SavedPage.module.less';

/**
 *
 * SavedPage (customer)
 * Workers the customer saved with the heart button, newest first.
 * Tapping the heart again on a card removes it from this list straight away.
 *
 */

const SavedPage = () => {
	const dispatch = useDispatch();
	const {saved, savedLoading} = useSelector((state) => state.workers);

	useEffect(() => {
		dispatch(fetchSavedWorkersAction());
	}, [dispatch]);

	let content;
	if (savedLoading && saved.length === 0) {
		content = <div className={css.grid}><WorkerCardSkeleton count={3} /></div>;
	} else if (saved.length === 0) {
		content = <EmptyState icon={<Heart />} title="No saved workers yet" message="Tap the heart on any worker to keep them here for later." action={<AppButton to={ROUTES.SEARCH}>Find workers</AppButton>} />;
	} else {
		content = (
			<div className={css.grid}>
				{saved.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}
			</div>
		);
	}

	return (
		<div data-testid={'savedPage'} className={`container ${css.page}`}>
			<h1 className={css.title}>Saved workers</h1>
			<p className={css.subtitle}>Your shortlist. Compare them and book the one you like.</p>
			<div className={css.content}>{content}</div>
		</div>
	);
};

export default SavedPage;
