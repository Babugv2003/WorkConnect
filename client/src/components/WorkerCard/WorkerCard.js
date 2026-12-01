import PropTypes from 'prop-types';

import {Link} from 'react-router-dom';

import {getWorkerPhoto} from '../../constants/photos';
import {getWorkerDetailsPath} from '../../constants/routes';
import {AVAILABILITY, VERIFICATION_STATUS} from '../../constants/workerOptions';
import {formatPrice} from '../../utils/format';
import Avatar from '../Avatar/Avatar';
import Photo from '../Photo/Photo';
import RatingStars from '../RatingStars/RatingStars';
import SaveButton from '../SaveButton/SaveButton';
import CategoryIcon from '../CategoryIcon/CategoryIcon';

import css from './WorkerCard.module.less';

/**
 *
 * Usage of WorkerCard
 * <WorkerCard worker={worker} />
 *
 * A photo of the trade on top, then the worker's details like a visiting card:
 * name in bold, trade, area, and the facts a customer checks first
 * (rating, experience, price).
 *
 */

const WorkerCard = ({worker}) => {
	const mainCategory = worker.categories[0];
	const isAvailable = worker.availability === AVAILABILITY.AVAILABLE;
	const isVerified = worker.verificationStatus === VERIFICATION_STATUS.APPROVED;
	const trades = worker.categories.map((category) => category.name).join(', ') || 'Worker';
	const photo = getWorkerPhoto(worker);

	return (
		<article data-testid={'workerCard'} className={css.card} style={{'--tone': mainCategory?.color || '#1d3e9e'}}>
			<div className={css.cover}>
				<Photo id={photo?.id} alt={photo?.alt || ''} tone={mainCategory?.color} fallbackIcon={<CategoryIcon slug={mainCategory?.slug} size={40} />} sizes="320px" />
				<span className={css.save}><SaveButton worker={worker} /></span>
			</div>

			<div className={css.top}>
				<Avatar name={worker.name} src={worker.avatarUrl} size={54} className={css.avatar} />
				<div className={css.identity}>
					<h3 className={css.name}>
						<Link to={getWorkerDetailsPath(worker.id)} className={css.nameLink}>{worker.name}</Link>
						{isVerified ? <span className={css.verified} title="Verified by WorkConnect"><span className="srOnly">Verified</span></span> : null}
					</h3>
					<p className={css.trade}><CategoryIcon slug={mainCategory?.slug} size={14} /> {trades}</p>
				</div>
			</div>

			<div className={css.addressRow}>
				<p className={css.address}>{worker.area}, {worker.city}</p>
				<span className={`${css.status} ${isAvailable ? css.available : css.busy}`}>{isAvailable ? 'Available' : 'Busy'}</span>
			</div>

			<div className={css.bottom}>
				<RatingStars rating={worker.ratingAvg} count={worker.ratingCount} />
				<span className={css.experience}>{worker.experienceYears} yrs</span>
				<span className={css.price}>{formatPrice(worker.priceAmount, worker.priceType)}</span>
			</div>
		</article>
	);
};

WorkerCard.propTypes = {
	worker: PropTypes.shape({
		area: PropTypes.string,
		availability: PropTypes.string,
		categories: PropTypes.array.isRequired,
		city: PropTypes.string,
		experienceYears: PropTypes.number,
		id: PropTypes.string.isRequired,
		name: PropTypes.string.isRequired,
		priceAmount: PropTypes.number,
		priceType: PropTypes.string,
		ratingAvg: PropTypes.number,
		ratingCount: PropTypes.number,
		verificationStatus: PropTypes.string
	}).isRequired
};

export default WorkerCard;
