import PropTypes from 'prop-types';

import {useEffect} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {Mail} from 'lucide-react';

import {ROUTES} from '../../constants/routes';

import css from './HelpPage.module.less';

/**
 *
 * HelpPage (/help)
 * Short answers to the questions people actually ask, grouped by topic.
 * Each answer is a <details> element, so it opens without any JavaScript.
 * Links like /help#payments jump to a topic.
 *
 */

const TOPICS = [
	{
		id: 'booking',
		title: 'Booking a worker',
		questions: [
			{q: 'Do I pay anything when I book?', a: 'No. A booking is only a request. You pay after the work is done, once the worker marks the job as completed.'},
			{q: 'When can I see the worker\'s phone number?', a: 'As soon as the worker accepts your request. Until then both phone numbers stay hidden, so nobody gets calls for jobs they did not take.'},
			{q: 'Can I change the date?', a: 'Yes, until the work starts. Open the booking and choose "Change date or time". The worker gets a notification.'},
			{q: 'How do I cancel?', a: 'Open the booking and choose "Cancel booking". You can cancel while it is pending or accepted. Once the worker has started, call them first.'}
		]
	},
	{
		id: 'payments',
		title: 'Payments',
		questions: [
			{q: 'How do I pay?', a: 'When the job is completed you will see "Pay now" on the booking. Pick UPI, card, or cash if you already paid the worker by hand. You get a receipt either way.'},
			{q: 'Why is the final bill different from the estimate?', a: 'The estimate is the worker\'s usual rate. If parts were needed or the job took longer, the worker enters the final amount and a note when finishing. You see both before paying.'},
			{q: 'Is my card safe?', a: 'Your full card number never leaves the payment form. We only keep the last 4 digits and the card brand for the receipt.'},
			{q: 'Is this real money?', a: 'Not in this version. Payments run in test mode, so you can try the whole flow without being charged.'}
		]
	},
	{
		id: 'safety',
		title: 'Trust and safety',
		questions: [
			{q: 'Are workers checked?', a: 'Every new profile is reviewed by our team before it shows up in search. Profiles with missing or unclear details are sent back to the worker.'},
			{q: 'Can I trust the reviews?', a: 'Only customers who booked and completed a job with the worker can leave a review, one per booking.'},
			{q: 'Something went wrong with a job', a: 'Write to us with the booking number (you can find it at the top of the booking page) and we will look into it.'}
		]
	},
	{
		id: 'workers',
		title: 'For workers',
		questions: [
			{q: 'Does it cost anything to join?', a: 'No. Create an account, fill your profile and add a few photos of past work. Profiles with photos get more requests.'},
			{q: 'How long does verification take?', a: 'Usually within a day. You get a notification when your profile is approved or if something needs fixing.'},
			{q: 'I am busy this week', a: 'Switch your status to "Busy" on the dashboard. You stay in search, but customers cannot send new requests until you switch back.'}
		]
	}
];

const Question = ({item}) => (
	<details className={css.question}>
		<summary>{item.q}</summary>
		<p>{item.a}</p>
	</details>
);

Question.propTypes = {
	item: PropTypes.shape({a: PropTypes.string, q: PropTypes.string}).isRequired
};

const HelpPage = () => {
	const {hash} = useLocation();

	// /help#payments -> scroll to that topic after the page renders
	useEffect(() => {
		if (hash) {
			document.getElementById(hash.slice(1))?.scrollIntoView({block: 'start'});
		}
	}, [hash]);

	return (
		<div data-testid={'helpPage'} className={`container ${css.page}`}>
			<h1 className={css.title}>Help</h1>
			<p className={css.lead}>Quick answers about booking, paying and working on WorkConnect.</p>

			<nav className={css.jump} aria-label="Topics">
				{TOPICS.map((topic) => <a key={topic.id} href={`#${topic.id}`}>{topic.title}</a>)}
			</nav>

			<div className={css.topics}>
				{TOPICS.map((topic) => (
					<section key={topic.id} id={topic.id} className={css.topic}>
						<h2 className={css.topicTitle}>{topic.title}</h2>
						{topic.questions.map((item) => <Question key={item.q} item={item} />)}
					</section>
				))}
			</div>

			<div className={css.contact}>
				<Mail size={20} aria-hidden="true" />
				<p>Still stuck? Write to <a href="mailto:support@workconnect.in">support@workconnect.in</a> or <Link to={ROUTES.SEARCH}>go back to finding a worker</Link>.</p>
			</div>
		</div>
	);
};

export default HelpPage;
