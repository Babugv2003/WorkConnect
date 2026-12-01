import PropTypes from 'prop-types';

import css from './WorkerCardSkeleton.module.less';

/**
 *
 * Usage of WorkerCardSkeleton
 * <WorkerCardSkeleton />            -> one grey placeholder card
 * <WorkerCardSkeleton count={4} />  -> four of them
 *
 * Same shape as WorkerCard, shown while workers are loading,
 * so the page does not jump when the real cards arrive.
 *
 */

const SkeletonCard = () => (
	<div className={css.card} aria-hidden="true">
		<span className={css.cover} />
		<div className={css.top}>
			<span className={css.avatar} />
			<div className={css.lines}>
				<span className={css.line} style={{width: '70%'}} />
				<span className={css.line} style={{width: '45%'}} />
			</div>
		</div>
		<span className={css.line} style={{width: '55%'}} />
		<div className={css.bottom}>
			<span className={css.line} style={{width: '30%'}} />
			<span className={css.pill} />
		</div>
	</div>
);

const WorkerCardSkeleton = ({count = 1}) => (
	<>
		{Array.from({length: count}, (item, index) => <SkeletonCard key={index} />)}
		<span className="srOnly" role="status">Loading workers</span>
	</>
);

WorkerCardSkeleton.propTypes = {
	count: PropTypes.number
};

export default WorkerCardSkeleton;
