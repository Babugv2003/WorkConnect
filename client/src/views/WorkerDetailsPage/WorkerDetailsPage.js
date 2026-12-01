import PropTypes from 'prop-types';

import {useCallback, useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useParams} from 'react-router-dom';
import {BadgeCheck, MapPin, SearchX} from 'lucide-react';

import {fetchMyBookingsAction} from '../../actions/bookingActions';
import {fetchWorkerDetailsAction} from '../../actions/workerActions';
import AppButton from '../../components/AppButton/AppButton';
import Avatar from '../../components/Avatar/Avatar';
import CategoryIcon from '../../components/CategoryIcon/CategoryIcon';
import EmptyState from '../../components/EmptyState/EmptyState';
import Lightbox from '../../components/Lightbox/Lightbox';
import Loader from '../../components/Loader/Loader';
import Photo from '../../components/Photo/Photo';
import RatingStars from '../../components/RatingStars/RatingStars';
import SaveButton from '../../components/SaveButton/SaveButton';
import ShareButton from '../../components/ShareButton/ShareButton';
import {getPhotoUrl, getTradePhoto} from '../../constants/photos';
import {ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';
import {WEEK_DAYS} from '../../constants/workerOptions';
import {formatTimeAgo} from '../../utils/format';
import {rememberWorker} from '../../utils/recentlyViewed';

import BookingPanel from './BookingPanel';

import css from './WorkerDetailsPage.module.less';

/**
 *
 * WorkerDetailsPage
 * Left: profile, about, past work (tap to enlarge), reviews. Right: price + booking panel.
 * Customers can save and share the profile.
 *
 */

// One "past work" photo. Tapping it opens the photo viewer.
const PortfolioTile = ({item, index, photoId, icon, onOpen}) => {
	const openHandler = useCallback(() => onOpen(index), [index, onOpen]);
	return (
		<figure className={css.workTile}>
			<button type="button" className={css.workButton} onClick={openHandler} aria-label={`Open photo: ${item.title}`}>
				<Photo src={item.url} id={photoId} alt={item.title} tone={item.tone} fallbackIcon={icon} sizes="(min-width: 640px) 260px, 50vw" />
			</button>
			<figcaption>{item.title}</figcaption>
		</figure>
	);
};

PortfolioTile.propTypes = {
	icon: PropTypes.node,
	index: PropTypes.number.isRequired,
	item: PropTypes.shape({title: PropTypes.string, tone: PropTypes.string, url: PropTypes.string}).isRequired,
	onOpen: PropTypes.func.isRequired,
	photoId: PropTypes.number
};

const WorkerDetailsPage = () => {
	const dispatch = useDispatch();
	const {workerId} = useParams();
	const {details: worker, detailsLoading, detailsError} = useSelector((state) => state.workers);
	const user = useSelector((state) => state.auth.user);
	const [viewerIndex, setViewerIndex] = useState(null);

	useEffect(() => {
		dispatch(fetchWorkerDetailsAction(workerId));
	}, [dispatch, workerId]);

	// Remember this worker for the "Recently viewed" row on the Home page
	useEffect(() => {
		if (worker && worker.id === workerId) {
			rememberWorker(worker);
		}
	}, [worker, workerId]);

	// A customer needs their bookings to know if they already booked this worker
	useEffect(() => {
		if (user?.role === ROLES.CUSTOMER) {
			dispatch(fetchMyBookingsAction());
		}
	}, [dispatch, user]);

	// Also wait if the store still holds the previous worker we opened
	if (detailsLoading || (!detailsError && worker?.id !== workerId)) {
		return <Loader text="Loading profile..." />;
	}

	if (detailsError) {
		return (
			<div className={`container ${css.page}`}>
				<EmptyState icon={<SearchX />} title="Worker not found" message={detailsError} action={<AppButton to={ROUTES.SEARCH}>Back to search</AppButton>} />
			</div>
		);
	}

	const mainCategory = worker.categories[0];
	const mainColor = mainCategory?.color || '#1d3e9e';
	const tradePhoto = getTradePhoto(mainCategory?.slug);
	const galleryIds = tradePhoto ? [tradePhoto.cover, ...tradePhoto.gallery] : [];
	// Uploaded photos have a url; demo photos use stock photos of the trade
	const portfolioSrc = (item, index) => item.url || (galleryIds.length ? getPhotoUrl(galleryIds[index % galleryIds.length], 1200) : '');
	const viewerImages = worker.portfolio.map((item, index) => ({src: portfolioSrc(item, index), caption: item.title}));

	return (
		<div data-testid={'workerDetailsPage'} className={`container ${css.page}`}>
			<div className={css.layout}>
				<div className={css.main}>
					<section className={css.profileCard} style={{'--tone': mainColor}}>
						<div className={css.cover}>
							<Photo id={tradePhoto?.cover} alt={tradePhoto?.alt || ''} tone={mainColor} fallbackIcon={<CategoryIcon slug={mainCategory?.slug} size={48} />} sizes="(min-width: 992px) 800px, 100vw" eager />
						</div>
						<div className={css.profileBody}>
							<Avatar name={worker.name} src={worker.avatarUrl} size={104} className={css.bigAvatar} />
							<div className={css.nameRow}>
								<h1 className={css.name}>{worker.name}</h1>
								{worker.verificationStatus === 'approved' ? <span className={css.verified}><BadgeCheck size={14} aria-hidden="true" /> Verified</span> : null}
								<span className={css.nameActions}>
									<SaveButton worker={worker} variant="label" />
									<ShareButton title={`${worker.name}, ${mainCategory?.name || 'worker'} on WorkConnect`} />
								</span>
							</div>
							<p className={css.location}><MapPin size={16} aria-hidden="true" /> {worker.area}, {worker.city}. Travels up to {worker.serviceRadiusKm} km</p>
							<div className={css.skills}>
								{worker.categories.map((category) => <span key={category.id} className={css.skill}><CategoryIcon slug={category.slug} size={14} /> {category.name}</span>)}
							</div>

							<dl className={css.facts}>
								<div><dt>Rating</dt><dd><RatingStars rating={worker.ratingAvg} count={worker.ratingCount} size="medium" /></dd></div>
								<div><dt>Experience</dt><dd>{worker.experienceYears} years</dd></div>
								<div><dt>Jobs done</dt><dd>{worker.completedJobs}</dd></div>
								<div><dt>Speaks</dt><dd>{worker.languages.join(', ') || '—'}</dd></div>
							</dl>

							<div className={css.days} aria-label="Working days">
								{WEEK_DAYS.map((day) => <span key={day.value} className={worker.workingDays.includes(day.value) ? css.dayOn : css.dayOff}>{day.label}</span>)}
							</div>
						</div>
					</section>

					<section className={css.block}>
						<h2>About</h2>
						<p className={css.about}>{worker.description || 'No description yet.'}</p>
					</section>

					<section className={css.block}>
						<h2>Past work</h2>
						{worker.portfolio.length > 0 ? (
							<div className={css.portfolio}>
								{worker.portfolio.map((item, index) => (
									<PortfolioTile key={item.id} item={item} index={index} photoId={item.url ? undefined : galleryIds[index % galleryIds.length]} icon={<CategoryIcon slug={mainCategory?.slug} size={32} />} onOpen={setViewerIndex} />
								))}
							</div>
						) : <p className={css.muted}>No photos added yet.</p>}
					</section>

					<section className={css.block}>
						<h2>Reviews <span className={css.muted}>({worker.reviews.length})</span></h2>
						{worker.reviews.length > 0 ? (
							<ul className={css.reviews}>
								{worker.reviews.map((review) => (
									<li key={review.id} className={css.review}>
										<Avatar name={review.customerName} src={review.customerAvatar} size={40} />
										<div>
											<div className={css.reviewHead}>
												<strong>{review.customerName}</strong>
												<RatingStars rating={review.rating} />
												<span className={css.muted}>{formatTimeAgo(review.createdAt)}</span>
											</div>
											{review.comment ? <p>{review.comment}</p> : null}
										</div>
									</li>
								))}
							</ul>
						) : <p className={css.muted}>No reviews yet. Be the first to hire {worker.name.split(' ')[0]}!</p>}
					</section>
				</div>

				<aside className={css.side}>
					<BookingPanel worker={worker} />
				</aside>
			</div>

			<Lightbox images={viewerImages} index={viewerIndex} onChange={setViewerIndex} />
		</div>
	);
};

export default WorkerDetailsPage;
