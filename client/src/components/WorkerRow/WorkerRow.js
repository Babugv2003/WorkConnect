import PropTypes from 'prop-types';

import {useCallback, useRef} from 'react';
import {Link} from 'react-router-dom';
import {ChevronLeft, ChevronRight} from 'lucide-react';

import WorkerCard from '../WorkerCard/WorkerCard';
import WorkerCardSkeleton from '../WorkerCardSkeleton/WorkerCardSkeleton';

import css from './WorkerRow.module.less';

/**
 *
 * Usage of WorkerRow
 * <WorkerRow title="Top rated near you" workers={workers} seeAllTo="/search" />
 * <WorkerRow title="..." workers={[]} loading />   -> grey placeholder cards while loading
 *
 * A titled row of worker cards that scrolls sideways.
 * On desktop the arrow buttons scroll by one "page" of cards.
 *
 */

const WorkerRow = ({title, subtitle, workers, seeAllTo, loading = false}) => {
	const trackRef = useRef(null);

	const scrollBy = useCallback((direction) => {
		const track = trackRef.current;
		if (track) {
			track.scrollBy({left: direction * track.clientWidth * 0.9, behavior: 'smooth'});
		}
	}, []);

	const previousHandler = useCallback(() => scrollBy(-1), [scrollBy]);
	const nextHandler = useCallback(() => scrollBy(1), [scrollBy]);

	if (workers.length === 0 && !loading) {
		return null;
	}

	return (
		<section data-testid={'workerRow'} className={css.row}>
			<div className={css.head}>
				<div>
					<h2 className={css.title}>{title}</h2>
					{subtitle ? <p className={css.subtitle}>{subtitle}</p> : null}
				</div>
				<div className={css.controls}>
					{seeAllTo ? <Link to={seeAllTo} className={css.seeAll}>See all</Link> : null}
					<button type="button" className={css.arrow} onClick={previousHandler} aria-label="Scroll left"><ChevronLeft size={18} aria-hidden="true" /></button>
					<button type="button" className={css.arrow} onClick={nextHandler} aria-label="Scroll right"><ChevronRight size={18} aria-hidden="true" /></button>
				</div>
			</div>

			<div ref={trackRef} className={`hideScrollbar ${css.track}`}>
				{workers.length === 0 && loading ? <WorkerCardSkeleton count={4} /> : workers.map((worker) => (
					<div key={worker.id} className={css.item}>
						<WorkerCard worker={worker} />
					</div>
				))}
			</div>
		</section>
	);
};

WorkerRow.propTypes = {
	title: PropTypes.string.isRequired,
	workers: PropTypes.array.isRequired,
	loading: PropTypes.bool,
	seeAllTo: PropTypes.string,
	subtitle: PropTypes.string
};

export default WorkerRow;
