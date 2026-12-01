import {daysFromTodayIso} from '../../format';

/**
 *
 * Mock data (sample database)
 * Used until the Java backend is ready.
 *
 * Demo logins (phone / password):
 *   Customer : 9111111111 / demo123
 *   Worker   : 9800000001 / worker123
 *   Admin    : 9000000000 / admin123
 *
 */

const HOUR_MS = 60 * 60 * 1000;

const hoursAgo = (hours) => new Date(Date.now() - hours * HOUR_MS).toISOString();

const CATEGORIES = [
	{id: 'c1', name: 'Electrician', slug: 'electrician', icon: '⚡', color: '#FFC233'},
	{id: 'c2', name: 'Plumber', slug: 'plumber', icon: '🔧', color: '#5AA9FF'},
	{id: 'c3', name: 'Mason', slug: 'mason', icon: '🧱', color: '#FF8A5B'},
	{id: 'c4', name: 'Carpenter', slug: 'carpenter', icon: '🪚', color: '#C99A6B'},
	{id: 'c5', name: 'Painter', slug: 'painter', icon: '🎨', color: '#B884FF'},
	{id: 'c6', name: 'Welder', slug: 'welder', icon: '🔥', color: '#FF6B6B'},
	{id: 'c7', name: 'AC Repair', slug: 'ac-repair', icon: '❄️', color: '#5BD8D0'},
	{id: 'c8', name: 'Cleaner', slug: 'cleaner', icon: '🧹', color: '#7BD389'}
];

const USERS = [
	{id: 'u1', name: 'Admin', phone: '9000000000', password: 'admin123', role: 'admin'},
	{id: 'u2', name: 'Priya Sharma', phone: '9111111111', password: 'demo123', role: 'customer'},
	{id: 'u3', name: 'Rahul Mehta', phone: '9111111112', password: 'demo123', role: 'customer'},
	{id: 'u4', name: 'Anita Desai', phone: '9111111113', password: 'demo123', role: 'customer'},
	{id: 'u5', name: 'Faizal Khan', phone: '9111111114', password: 'demo123', role: 'customer'},
	{id: 'u10', name: 'Ravi Kumar', phone: '9800000001', password: 'worker123', role: 'worker'},
	{id: 'u11', name: 'Suresh Patil', phone: '9800000002', password: 'worker123', role: 'worker'},
	{id: 'u12', name: 'Mohammed Irfan', phone: '9800000003', password: 'worker123', role: 'worker'},
	{id: 'u13', name: 'Lakshmi Devi', phone: '9800000004', password: 'worker123', role: 'worker'},
	{id: 'u14', name: 'Arjun Reddy', phone: '9800000005', password: 'worker123', role: 'worker'},
	{id: 'u15', name: 'Ganesh Shinde', phone: '9800000006', password: 'worker123', role: 'worker'},
	{id: 'u16', name: 'Prakash Yadav', phone: '9800000007', password: 'worker123', role: 'worker'},
	{id: 'u17', name: 'Imran Shaikh', phone: '9800000008', password: 'worker123', role: 'worker'},
	{id: 'u18', name: 'Venkatesh Rao', phone: '9800000009', password: 'worker123', role: 'worker'},
	{id: 'u19', name: 'Manjunath Gowda', phone: '9800000010', password: 'worker123', role: 'worker'},
	{id: 'u20', name: 'Sanjay Verma', phone: '9800000011', password: 'worker123', role: 'worker'},
	{id: 'u21', name: 'Kiran Naik', phone: '9800000012', password: 'worker123', role: 'worker'},
	{id: 'u22', name: 'Deepak Singh', phone: '9800000013', password: 'worker123', role: 'worker'}
].map((user, index) => ({...user, email: '', isBlocked: false, createdAt: hoursAgo(24 * (120 - index * 5))}));

// Builds one worker profile with sensible defaults
const worker = (id, userId, details) => ({
	id,
	userId,
	serviceRadiusKm: 10,
	languages: ['Hindi', 'English'],
	workingDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
	availability: 'available',
	verificationStatus: 'approved',
	rejectionReason: '',
	totalEarnings: 0,
	portfolio: [],
	...details
});

const WORKERS = [
	worker('w1', 'u10', {
		categoryIds: ['c1'], experienceYears: 8, city: 'Bengaluru', area: 'Indiranagar', pincode: '560038',
		priceType: 'hour', priceAmount: 350, ratingAvg: 4.8, ratingCount: 52, completedJobs: 214, totalEarnings: 186400,
		languages: ['Kannada', 'Hindi', 'English'],
		description: 'Licensed electrician. House wiring, fan and light fitting, MCB and inverter installation. I bring my own tools and always test before I leave.',
		portfolio: [{id: 'p1', title: 'Full house rewiring', tone: '#FFC233'}, {id: 'p2', title: 'Modular switch boards', tone: '#5AA9FF'}, {id: 'p3', title: 'Inverter setup', tone: '#7BD389'}]
	}),
	worker('w2', 'u11', {
		categoryIds: ['c2'], experienceYears: 12, city: 'Pune', area: 'Kothrud', pincode: '411038',
		priceType: 'hour', priceAmount: 300, ratingAvg: 4.6, ratingCount: 38, completedJobs: 301, languages: ['Marathi', 'Hindi'],
		description: 'Leak fixing, tap and tank fitting, bathroom plumbing. Same-day visits in Kothrud and nearby areas.',
		portfolio: [{id: 'p4', title: 'Bathroom pipeline', tone: '#5AA9FF'}, {id: 'p5', title: 'Overhead tank fitting', tone: '#5BD8D0'}]
	}),
	worker('w3', 'u12', {
		categoryIds: ['c3'], experienceYears: 15, city: 'Hyderabad', area: 'Tolichowki', pincode: '500008',
		priceType: 'day', priceAmount: 900, ratingAvg: 4.9, ratingCount: 71, completedJobs: 388, languages: ['Telugu', 'Hindi', 'Urdu'],
		description: 'Cement work, plastering, brick work, flooring and compound walls. Small repairs to full house construction.',
		portfolio: [{id: 'p6', title: 'Compound wall', tone: '#FF8A5B'}, {id: 'p7', title: 'Wall plastering', tone: '#C99A6B'}, {id: 'p8', title: 'Granite flooring', tone: '#B884FF'}]
	}),
	worker('w4', 'u13', {
		categoryIds: ['c8'], experienceYears: 5, city: 'Chennai', area: 'T Nagar', pincode: '600017',
		priceType: 'job', priceAmount: 1200, ratingAvg: 4.7, ratingCount: 44, completedJobs: 162, languages: ['Tamil', 'English'],
		description: 'Deep cleaning for homes and offices: kitchen, bathroom, sofa and full-house cleaning. Team of 3.'
	}),
	worker('w5', 'u14', {
		categoryIds: ['c7'], experienceYears: 6, city: 'Hyderabad', area: 'Madhapur', pincode: '500081',
		priceType: 'job', priceAmount: 499, ratingAvg: 4.5, ratingCount: 29, completedJobs: 140, availability: 'busy', languages: ['Telugu', 'English'],
		description: 'AC service, gas refill, installation and uninstallation for split and window ACs.'
	}),
	worker('w6', 'u15', {
		categoryIds: ['c4'], experienceYears: 10, city: 'Mumbai', area: 'Andheri', pincode: '400053',
		priceType: 'day', priceAmount: 1000, ratingAvg: 4.4, ratingCount: 22, completedJobs: 97, languages: ['Marathi', 'Hindi'],
		description: 'Modular kitchen, wardrobes, door repair and furniture assembly.'
	}),
	worker('w7', 'u16', {
		categoryIds: ['c5'], experienceYears: 9, city: 'Delhi', area: 'Lajpat Nagar', pincode: '110024',
		priceType: 'day', priceAmount: 850, ratingAvg: 4.6, ratingCount: 31, completedJobs: 120, languages: ['Hindi', 'Punjabi'],
		description: 'Interior and exterior painting, texture walls, waterproofing. Clean work, furniture covered.'
	}),
	worker('w8', 'u17', {
		categoryIds: ['c6'], experienceYears: 11, city: 'Pune', area: 'Hadapsar', pincode: '411028',
		priceType: 'day', priceAmount: 950, ratingAvg: 4.3, ratingCount: 17, completedJobs: 85, languages: ['Hindi', 'Marathi'],
		description: 'Gates, grills, window frames and shed fabrication. On-site welding available.'
	}),
	worker('w9', 'u18', {
		categoryIds: ['c1', 'c7'], experienceYears: 7, city: 'Chennai', area: 'Velachery', pincode: '600042',
		priceType: 'hour', priceAmount: 300, ratingAvg: 4.7, ratingCount: 40, completedJobs: 176, languages: ['Tamil', 'English'],
		description: 'Electrical repairs and AC servicing in one visit. Quick, neat and on time.'
	}),
	worker('w10', 'u19', {
		categoryIds: ['c3', 'c5'], experienceYears: 13, city: 'Bengaluru', area: 'Jayanagar', pincode: '560041',
		priceType: 'day', priceAmount: 950, ratingAvg: 4.8, ratingCount: 58, completedJobs: 260, languages: ['Kannada', 'Tamil', 'Hindi'],
		description: 'Mason and painter. Wall repair, plastering and painting done by one person, so no waiting between jobs.',
		portfolio: [{id: 'p9', title: 'Balcony repaint', tone: '#B884FF'}, {id: 'p10', title: 'Crack repair', tone: '#FF8A5B'}]
	}),
	worker('w11', 'u20', {
		categoryIds: ['c2'], experienceYears: 4, city: 'Delhi', area: 'Rohini', pincode: '110085',
		priceType: 'hour', priceAmount: 250, ratingAvg: 4.2, ratingCount: 12, completedJobs: 48,
		description: 'Tap leakage, drain blocks, washbasin and geyser fitting.'
	}),
	worker('w12', 'u21', {
		categoryIds: ['c1'], experienceYears: 2, city: 'Bengaluru', area: 'Whitefield', pincode: '560066',
		priceType: 'hour', priceAmount: 280, ratingAvg: 0, ratingCount: 0, completedJobs: 0, verificationStatus: 'pending',
		description: 'ITI certified electrician. Light fitting, fan repair and small wiring jobs.'
	}),
	worker('w13', 'u22', {
		categoryIds: ['c4'], experienceYears: 6, city: 'Bengaluru', area: 'HSR Layout', pincode: '560102',
		priceType: 'day', priceAmount: 900, ratingAvg: 0, ratingCount: 0, completedJobs: 0, verificationStatus: 'pending',
		description: 'Furniture repair, bed and wardrobe making, door lock fitting.'
	})
];

const REVIEWS = [
	{id: 'r1', bookingId: 'b5', workerId: 'w1', customerId: 'u4', customerName: 'Anita Desai', rating: 5, comment: 'Ravi fixed the full kitchen wiring in 2 hours. Very neat work and explained everything.', createdAt: hoursAgo(24 * 9)},
	{id: 'r2', bookingId: 'x1', workerId: 'w1', customerId: 'u3', customerName: 'Rahul Mehta', rating: 5, comment: 'On time, polite and fair price. Will call again.', createdAt: hoursAgo(24 * 20)},
	{id: 'r3', bookingId: 'x2', workerId: 'w1', customerId: 'u5', customerName: 'Faizal Khan', rating: 4, comment: 'Good work on the inverter. Came 30 minutes late but informed before.', createdAt: hoursAgo(24 * 33)},
	{id: 'r4', bookingId: 'x3', workerId: 'w3', customerId: 'u3', customerName: 'Rahul Mehta', rating: 5, comment: 'Best mason in the area. The plastering finish is very smooth.', createdAt: hoursAgo(24 * 12)},
	{id: 'r5', bookingId: 'x4', workerId: 'w3', customerId: 'u4', customerName: 'Anita Desai', rating: 5, comment: 'Built our compound wall in 4 days, exactly as promised.', createdAt: hoursAgo(24 * 40)},
	{id: 'r6', bookingId: 'x5', workerId: 'w10', customerId: 'u5', customerName: 'Faizal Khan', rating: 5, comment: 'Repaired wall cracks and painted the same week. Saved me a lot of time.', createdAt: hoursAgo(24 * 15)},
	{id: 'r7', bookingId: 'x6', workerId: 'w2', customerId: 'u4', customerName: 'Anita Desai', rating: 4, comment: 'Fixed the leak quickly. Good behaviour.', createdAt: hoursAgo(24 * 8)}
];

// Every step from "pending" up to the current status, 2 hours apart
const STEPS = ['pending', 'accepted', 'in_progress', 'completed'];

const buildHistory = (status, createdAt) => {
	const lastStep = STEPS.includes(status) ? STEPS.indexOf(status) : 0;
	const start = new Date(createdAt).getTime();
	const history = STEPS.slice(0, lastStep + 1).map((step, index) => ({status: step, at: new Date(start + index * 2 * HOUR_MS).toISOString(), note: ''}));
	if (!STEPS.includes(status)) {
		history.push({status, at: new Date(start + HOUR_MS).toISOString(), note: ''});
	}
	return history;
};

const createBooking = (id, details) => {
	const createdAt = details.createdAt || hoursAgo(5);
	return {
		id,
		address: {line: '42, 2nd Cross, 5th Main', area: 'Indiranagar', city: 'Bengaluru', pincode: '560038'},
		cancelReason: '',
		isReviewed: false,
		paymentStatus: 'unpaid',
		...details,
		createdAt,
		statusHistory: buildHistory(details.status, createdAt)
	};
};

const BOOKINGS = [
	createBooking('b1', {
		customerId: 'u2', workerId: 'w1', categoryId: 'c1', status: 'pending', amount: 350,
		description: 'Two ceiling fans are not working. Need a wiring check in the hall and bedroom.',
		scheduledDate: daysFromTodayIso(2), timeSlot: 'morning', createdAt: hoursAgo(3)
	}),
	createBooking('b2', {
		customerId: 'u2', workerId: 'w10', categoryId: 'c3', status: 'accepted', amount: 950,
		description: 'Plastering for one bedroom wall, around 120 sq ft. Old plaster is coming off.',
		scheduledDate: daysFromTodayIso(4), timeSlot: 'afternoon', createdAt: hoursAgo(28)
	}),
	createBooking('b3', {
		customerId: 'u2', workerId: 'w10', categoryId: 'c5', status: 'completed', amount: 1900,
		description: 'Paint the balcony walls and grill. Paint will be provided.',
		scheduledDate: daysFromTodayIso(-6), timeSlot: 'morning', createdAt: hoursAgo(24 * 8)
	}),
	createBooking('b4', {
		customerId: 'u3', workerId: 'w1', categoryId: 'c1', status: 'in_progress', amount: 700,
		description: 'Inverter wiring for 3 rooms and a new MCB box.',
		scheduledDate: daysFromTodayIso(0), timeSlot: 'morning', createdAt: hoursAgo(30),
		address: {line: '18, Lake View Apartments', area: 'Domlur', city: 'Bengaluru', pincode: '560071'}
	}),
	createBooking('b5', {
		customerId: 'u4', workerId: 'w1', categoryId: 'c1', status: 'completed', amount: 700, isReviewed: true, paymentStatus: 'paid',
		description: 'Kitchen wiring and 4 new sockets.',
		scheduledDate: daysFromTodayIso(-10), timeSlot: 'evening', createdAt: hoursAgo(24 * 11),
		address: {line: '7, Rose Villa', area: 'HAL 2nd Stage', city: 'Bengaluru', pincode: '560008'}
	}),
	createBooking('b6', {
		customerId: 'u5', workerId: 'w1', categoryId: 'c1', status: 'pending', amount: 350,
		description: 'New switch board installation in the kitchen. Board is already bought.',
		scheduledDate: daysFromTodayIso(1), timeSlot: 'evening', createdAt: hoursAgo(1),
		address: {line: '203, Sai Residency', area: 'Indiranagar', city: 'Bengaluru', pincode: '560038'}
	})
];

const PAYMENTS = [
	{id: 'pay1', bookingId: 'b5', customerId: 'u4', method: 'upi', amount: 700, transactionId: 'WC000000000001', details: 'UPI anita@okicici', paidAt: hoursAgo(24 * 10)}
];

const NOTIFICATIONS = [
	{id: 'n1', userId: 'u2', title: 'Booking accepted', message: 'Manjunath Gowda accepted your Mason booking.', link: '/my-bookings', isRead: false, createdAt: hoursAgo(20)},
	{id: 'n2', userId: 'u2', title: 'Job completed', message: 'Your Painter job is completed. Please pay and rate Manjunath Gowda.', link: '/my-bookings', isRead: false, createdAt: hoursAgo(24 * 6)},
	{id: 'n3', userId: 'u10', title: 'New booking request', message: 'Faizal Khan wants an Electrician tomorrow evening.', link: '/worker/dashboard', isRead: false, createdAt: hoursAgo(1)},
	{id: 'n4', userId: 'u10', title: 'New 5-star review', message: 'Anita Desai rated your work 5 stars.', link: '/worker/dashboard', isRead: true, createdAt: hoursAgo(24 * 9)}
];

// A fresh copy every time, so the original data is never changed
export const buildSeedData = () => JSON.parse(JSON.stringify({
	categories: CATEGORIES,
	users: USERS,
	workers: WORKERS,
	reviews: REVIEWS,
	bookings: BOOKINGS,
	notifications: NOTIFICATIONS,
	payments: PAYMENTS
}));

export default buildSeedData;
