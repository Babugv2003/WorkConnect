import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {MapPin} from 'lucide-react';

import {fetchRecentActivityAction, fetchRecentReviewsAction, fetchTopWorkersAction} from '../../actions/workerActions';
import AppButton from '../../components/AppButton/AppButton';
import CategoryGrid from '../../components/CategoryGrid/CategoryGrid';
import EmptyState from '../../components/EmptyState/EmptyState';
import HomeHero from '../../components/HomeHero/HomeHero';
import Photo from '../../components/Photo/Photo';
import PriceGuide from '../../components/PriceGuide/PriceGuide';
import ReviewMarquee from '../../components/ReviewMarquee/ReviewMarquee';
import WorkerRow from '../../components/WorkerRow/WorkerRow';
import {JOIN_PHOTO} from '../../constants/photos';
import {ROLES} from '../../constants/roles';
import {ROUTES} from '../../constants/routes';
import {getRecentlyViewed} from '../../utils/recentlyViewed';

import css from './HomePage.module.less';

/**
 *
 * HomePage
 * Hero (search + photos + recent bookings) -> recently viewed (if any) -> services
 * -> top rated -> price guide -> budget friendly -> customer reviews -> how it works -> join as a worker
 * Everything follows the city picked in the header.
 *
 */

// A real sequence, so the steps are numbered
const STEPS = [
	{title: 'Pick a service', text: 'Search for what you need or choose a service and the problem.'},
	{title: 'Choose a worker', text: 'Compare reviews, experience and price. Every profile is checked by us.'},
	{title: 'Send a request', text: 'Choose a date and a time slot. No payment now.'},
	{title: 'Talk directly', text: 'When the worker accepts, call or WhatsApp them. Pay by UPI, card or cash once the job is done.'}
];

const HomePage = () => {
	const dispatch = useDispatch();
	const city = useSelector((state) => state.ui.city);
	const workers = useSelector((state) => state.workers.topWorkers);
	const topLoading = useSelector((state) => state.workers.topLoading);
	const reviews = useSelector((state) => state.workers.recentReviews);
	const activity = useSelector((state) => state.workers.recentActivity);
	const user = useSelector((state) => state.auth.user);
	// Read once when the page opens; it changes only on worker pages
	const [recentlyViewed] = useState(getRecentlyViewed);

	// Load workers again when the city changes
	useEffect(() => {
		dispatch(fetchTopWorkersAction(city));
	}, [city, dispatch]);

	useEffect(() => {
		dispatch(fetchRecentActivityAction());
		dispatch(fetchRecentReviewsAction());
	}, [dispatch]);

	const placeText = city ? `in ${city}` : 'near you';
	const budgetFriendly = [...workers].sort((a, b) => a.priceAmount - b.priceAmount);

	return (
		<div data-testid={'homePage'}>
			<HomeHero activity={activity} />

			<div className={`container ${css.body}`}>
				{recentlyViewed.length > 0 ? <WorkerRow title="Recently viewed" subtitle="Pick up where you left off" workers={recentlyViewed} /> : null}

				<CategoryGrid workers={workers} />

				{workers.length === 0 && !topLoading ? (
					<EmptyState icon={<MapPin />} title={`No workers ${placeText} yet`} message="Pick another city from the location menu at the top." />
				) : (
					<WorkerRow title={`Top rated ${placeText}`} subtitle="Highest reviews from customers who booked them" workers={workers} seeAllTo={ROUTES.SEARCH} loading={topLoading} />
				)}

				<PriceGuide />

				{workers.length > 0 ? <WorkerRow title="Budget friendly" subtitle="Sorted by lowest price" workers={budgetFriendly} seeAllTo={ROUTES.SEARCH} /> : null}

				{reviews.length > 0 ? (
					<section>
						<h2 className={css.howTitle}>What customers say</h2>
						<ReviewMarquee reviews={reviews} />
					</section>
				) : null}

				<section>
					<h2 className={css.howTitle}>How WorkConnect works</h2>
					<ol className={css.steps}>
						{STEPS.map((step, index) => (
							<li key={step.title} className={css.step}>
								<span className={css.stepNumber} aria-hidden="true">{index + 1}</span>
								<h3>{step.title}</h3>
								<p>{step.text}</p>
							</li>
						))}
					</ol>
				</section>

				{user?.role !== ROLES.WORKER ? (
					<section className={css.join}>
						<div className={css.joinPhoto} aria-hidden="true">
							<Photo id={JOIN_PHOTO.id} alt="" sizes="(min-width: 860px) 50vw, 100vw" />
						</div>
						<div className={css.joinContent}>
							<h2 className={css.joinTitle}>Are you a skilled worker?</h2>
							<p className={css.joinText}>Join WorkConnect for free. Create your profile, show your past work and get booking requests from customers in your area.</p>
							<AppButton to={ROUTES.REGISTER} size="large">Join as a worker</AppButton>
						</div>
					</section>
				) : null}
			</div>
		</div>
	);
};

export default HomePage;
