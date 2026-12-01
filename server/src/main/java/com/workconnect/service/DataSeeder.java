package com.workconnect.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.entity.Availability;
import com.workconnect.entity.Booking;
import com.workconnect.entity.BookingStatus;
import com.workconnect.entity.BookingStatusChange;
import com.workconnect.entity.Category;
import com.workconnect.entity.Notification;
import com.workconnect.entity.Payment;
import com.workconnect.entity.PaymentMethod;
import com.workconnect.entity.PaymentStatus;
import com.workconnect.entity.PortfolioPhoto;
import com.workconnect.entity.PriceType;
import com.workconnect.entity.Review;
import com.workconnect.entity.Role;
import com.workconnect.entity.TimeSlot;
import com.workconnect.entity.User;
import com.workconnect.entity.VerificationStatus;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.repository.BookingRepository;
import com.workconnect.repository.CategoryRepository;
import com.workconnect.repository.NotificationRepository;
import com.workconnect.repository.PaymentRepository;
import com.workconnect.repository.ReviewRepository;
import com.workconnect.repository.UserRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * DataSeeder
 * Fills an EMPTY database with the same demo data the React app uses in mock mode,
 * so you can log in and click around right away.
 * It runs once when the app starts and does nothing if there are already users.
 *
 * Demo logins (phone / password):
 *   Customer : 9111111111 / demo123
 *   Worker   : 9800000001 / worker123
 *   Admin    : 9000000000 / admin123
 *
 */

@Component
public class DataSeeder implements CommandLineRunner {

	private static final Logger LOG = LoggerFactory.getLogger(DataSeeder.class);

	private final UserRepository userRepository;

	private final CategoryRepository categoryRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final BookingRepository bookingRepository;

	private final ReviewRepository reviewRepository;

	private final NotificationRepository notificationRepository;

	private final PaymentRepository paymentRepository;

	private final PasswordEncoder passwordEncoder;

	// Saved rows by their short demo name ("electrician", "u10", "w1" ...) so we can link them
	private final Map<String, Category> categories = new HashMap<>();

	private final Map<String, User> users = new HashMap<>();

	private final Map<String, WorkerProfile> workers = new HashMap<>();

	private final Map<String, Booking> bookings = new HashMap<>();

	public DataSeeder(UserRepository userRepository, CategoryRepository categoryRepository, WorkerProfileRepository workerProfileRepository, BookingRepository bookingRepository, ReviewRepository reviewRepository, NotificationRepository notificationRepository, PaymentRepository paymentRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.categoryRepository = categoryRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.bookingRepository = bookingRepository;
		this.reviewRepository = reviewRepository;
		this.notificationRepository = notificationRepository;
		this.paymentRepository = paymentRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(String... args) {
		if (userRepository.count() > 0) {
			return;
		}
		LOG.info("Empty database: adding demo data");
		addCategories();
		addUsers();
		addWorkers();
		addBookings();
		addReviews();
		addPayments();
		addNotifications();
		LOG.info("Demo data ready. Customer login: 9111111111 / demo123");
	}

	// ---------- Categories ----------

	private void addCategories() {
		addCategory("Electrician", "electrician", "#FFC233");
		addCategory("Plumber", "plumber", "#5AA9FF");
		addCategory("Mason", "mason", "#FF8A5B");
		addCategory("Carpenter", "carpenter", "#C99A6B");
		addCategory("Painter", "painter", "#B884FF");
		addCategory("Welder", "welder", "#FF6B6B");
		addCategory("AC Repair", "ac-repair", "#5BD8D0");
		addCategory("Cleaner", "cleaner", "#7BD389");
	}

	private void addCategory(String name, String slug, String color) {
		Category category = new Category();
		category.setName(name);
		category.setSlug(slug);
		category.setIcon(slug);
		category.setColor(color);
		categories.put(slug, categoryRepository.save(category));
	}

	// ---------- Users ----------

	private void addUsers() {
		String[][] rows = {
			{"u1", "Admin", "9000000000", "admin123", "ADMIN"},
			{"u2", "Priya Sharma", "9111111111", "demo123", "CUSTOMER"},
			{"u3", "Rahul Mehta", "9111111112", "demo123", "CUSTOMER"},
			{"u4", "Anita Desai", "9111111113", "demo123", "CUSTOMER"},
			{"u5", "Faizal Khan", "9111111114", "demo123", "CUSTOMER"},
			{"u10", "Ravi Kumar", "9800000001", "worker123", "WORKER"},
			{"u11", "Suresh Patil", "9800000002", "worker123", "WORKER"},
			{"u12", "Mohammed Irfan", "9800000003", "worker123", "WORKER"},
			{"u13", "Lakshmi Devi", "9800000004", "worker123", "WORKER"},
			{"u14", "Arjun Reddy", "9800000005", "worker123", "WORKER"},
			{"u15", "Ganesh Shinde", "9800000006", "worker123", "WORKER"},
			{"u16", "Prakash Yadav", "9800000007", "worker123", "WORKER"},
			{"u17", "Imran Shaikh", "9800000008", "worker123", "WORKER"},
			{"u18", "Venkatesh Rao", "9800000009", "worker123", "WORKER"},
			{"u19", "Manjunath Gowda", "9800000010", "worker123", "WORKER"},
			{"u20", "Sanjay Verma", "9800000011", "worker123", "WORKER"},
			{"u21", "Kiran Naik", "9800000012", "worker123", "WORKER"},
			{"u22", "Deepak Singh", "9800000013", "worker123", "WORKER"}
		};

		for (int index = 0; index < rows.length; index++) {
			String[] row = rows[index];
			User user = new User();
			user.setName(row[1]);
			user.setPhone(row[2]);
			user.setPasswordHash(passwordEncoder.encode(row[3]));
			user.setRole(Role.valueOf(row[4]));
			user.setEmail("");
			user.setAvatarUrl("");
			user.setBlocked(false);
			user.setCreatedAt(daysAgo(120 - index * 5));
			users.put(row[0], userRepository.save(user));
		}
	}

	// ---------- Workers ----------

	private void addWorkers() {
		WorkerProfile w1 = newWorker("w1", "u10", List.of("electrician"), 8, "Bengaluru", "Indiranagar", "560038", PriceType.HOUR, 350,
			"Licensed electrician. House wiring, fan and light fitting, MCB and inverter installation. I bring my own tools and always test before I leave.");
		setStats(w1, 4.8, 52, 214, 186400);
		replaceLanguages(w1, List.of("Kannada", "Hindi", "English"));
		addPortfolio(w1, "Full house rewiring", "#FFC233");
		addPortfolio(w1, "Modular switch boards", "#5AA9FF");
		addPortfolio(w1, "Inverter setup", "#7BD389");

		WorkerProfile w2 = newWorker("w2", "u11", List.of("plumber"), 12, "Pune", "Kothrud", "411038", PriceType.HOUR, 300,
			"Leak fixing, tap and tank fitting, bathroom plumbing. Same-day visits in Kothrud and nearby areas.");
		setStats(w2, 4.6, 38, 301, 0);
		replaceLanguages(w2, List.of("Marathi", "Hindi"));
		addPortfolio(w2, "Bathroom pipeline", "#5AA9FF");
		addPortfolio(w2, "Overhead tank fitting", "#5BD8D0");

		WorkerProfile w3 = newWorker("w3", "u12", List.of("mason"), 15, "Hyderabad", "Tolichowki", "500008", PriceType.DAY, 900,
			"Cement work, plastering, brick work, flooring and compound walls. Small repairs to full house construction.");
		setStats(w3, 4.9, 71, 388, 0);
		replaceLanguages(w3, List.of("Telugu", "Hindi", "Urdu"));
		addPortfolio(w3, "Compound wall", "#FF8A5B");
		addPortfolio(w3, "Wall plastering", "#C99A6B");
		addPortfolio(w3, "Granite flooring", "#B884FF");

		WorkerProfile w4 = newWorker("w4", "u13", List.of("cleaner"), 5, "Chennai", "T Nagar", "600017", PriceType.JOB, 1200,
			"Deep cleaning for homes and offices: kitchen, bathroom, sofa and full-house cleaning. Team of 3.");
		setStats(w4, 4.7, 44, 162, 0);
		replaceLanguages(w4, List.of("Tamil", "English"));

		WorkerProfile w5 = newWorker("w5", "u14", List.of("ac-repair"), 6, "Hyderabad", "Madhapur", "500081", PriceType.JOB, 499,
			"AC service, gas refill, installation and uninstallation for split and window ACs.");
		setStats(w5, 4.5, 29, 140, 0);
		replaceLanguages(w5, List.of("Telugu", "English"));
		w5.setAvailability(Availability.BUSY);

		WorkerProfile w6 = newWorker("w6", "u15", List.of("carpenter"), 10, "Mumbai", "Andheri", "400053", PriceType.DAY, 1000,
			"Modular kitchen, wardrobes, door repair and furniture assembly.");
		setStats(w6, 4.4, 22, 97, 0);
		replaceLanguages(w6, List.of("Marathi", "Hindi"));

		WorkerProfile w7 = newWorker("w7", "u16", List.of("painter"), 9, "Delhi", "Lajpat Nagar", "110024", PriceType.DAY, 850,
			"Interior and exterior painting, texture walls, waterproofing. Clean work, furniture covered.");
		setStats(w7, 4.6, 31, 120, 0);
		replaceLanguages(w7, List.of("Hindi", "Punjabi"));

		WorkerProfile w8 = newWorker("w8", "u17", List.of("welder"), 11, "Pune", "Hadapsar", "411028", PriceType.DAY, 950,
			"Gates, grills, window frames and shed fabrication. On-site welding available.");
		setStats(w8, 4.3, 17, 85, 0);
		replaceLanguages(w8, List.of("Hindi", "Marathi"));

		WorkerProfile w9 = newWorker("w9", "u18", List.of("electrician", "ac-repair"), 7, "Chennai", "Velachery", "600042", PriceType.HOUR, 300,
			"Electrical repairs and AC servicing in one visit. Quick, neat and on time.");
		setStats(w9, 4.7, 40, 176, 0);
		replaceLanguages(w9, List.of("Tamil", "English"));

		WorkerProfile w10 = newWorker("w10", "u19", List.of("mason", "painter"), 13, "Bengaluru", "Jayanagar", "560041", PriceType.DAY, 950,
			"Mason and painter. Wall repair, plastering and painting done by one person, so no waiting between jobs.");
		setStats(w10, 4.8, 58, 260, 0);
		replaceLanguages(w10, List.of("Kannada", "Tamil", "Hindi"));
		addPortfolio(w10, "Balcony repaint", "#B884FF");
		addPortfolio(w10, "Crack repair", "#FF8A5B");

		WorkerProfile w11 = newWorker("w11", "u20", List.of("plumber"), 4, "Delhi", "Rohini", "110085", PriceType.HOUR, 250,
			"Tap leakage, drain blocks, washbasin and geyser fitting.");
		setStats(w11, 4.2, 12, 48, 0);

		// Two new workers waiting for the admin to verify them
		WorkerProfile w12 = newWorker("w12", "u21", List.of("electrician"), 2, "Bengaluru", "Whitefield", "560066", PriceType.HOUR, 280,
			"ITI certified electrician. Light fitting, fan repair and small wiring jobs.");
		w12.setVerificationStatus(VerificationStatus.PENDING);

		WorkerProfile w13 = newWorker("w13", "u22", List.of("carpenter"), 6, "Bengaluru", "HSR Layout", "560102", PriceType.DAY, 900,
			"Furniture repair, bed and wardrobe making, door lock fitting.");
		w13.setVerificationStatus(VerificationStatus.PENDING);

		for (Map.Entry<String, WorkerProfile> entry : workers.entrySet()) {
			entry.setValue(workerProfileRepository.save(entry.getValue()));
		}
	}

	private WorkerProfile newWorker(String key, String userKey, List<String> categorySlugs, int experienceYears, String city, String area, String pincode, PriceType priceType, int priceAmount, String description) {
		WorkerProfile worker = new WorkerProfile();
		worker.setUser(users.get(userKey));
		for (String slug : categorySlugs) {
			worker.getCategories().add(categories.get(slug));
		}
		worker.setExperienceYears(experienceYears);
		worker.setCity(city);
		worker.setArea(area);
		worker.setPincode(pincode);
		worker.setServiceRadiusKm(10);
		worker.setPriceType(priceType);
		worker.setPriceAmount(priceAmount);
		worker.setDescription(description);
		worker.getLanguages().addAll(List.of("Hindi", "English"));
		worker.getWorkingDays().addAll(List.of("mon", "tue", "wed", "thu", "fri", "sat"));
		worker.setAvailability(Availability.AVAILABLE);
		worker.setVerificationStatus(VerificationStatus.APPROVED);
		worker.setRejectionReason("");
		workers.put(key, worker);
		return worker;
	}

	private void setStats(WorkerProfile worker, double ratingAvg, int ratingCount, int completedJobs, long totalEarnings) {
		worker.setRatingAvg(ratingAvg);
		worker.setRatingCount(ratingCount);
		worker.setCompletedJobs(completedJobs);
		worker.setTotalEarnings(totalEarnings);
	}

	private void replaceLanguages(WorkerProfile worker, List<String> languages) {
		worker.getLanguages().clear();
		worker.getLanguages().addAll(languages);
	}

	private void addPortfolio(WorkerProfile worker, String title, String tone) {
		PortfolioPhoto photo = new PortfolioPhoto();
		photo.setWorker(worker);
		photo.setTitle(title);
		photo.setTone(tone);
		photo.setUrl("");
		worker.getPortfolio().add(photo);
	}

	// ---------- Bookings ----------

	private void addBookings() {
		String[] priyaAddress = {"42, 2nd Cross, 5th Main", "Indiranagar", "Bengaluru", "560038"};

		addBooking("b1", "u2", "w1", "electrician", BookingStatus.PENDING, 350,
			"Two ceiling fans are not working. Need a wiring check in the hall and bedroom.",
			2, TimeSlot.MORNING, hoursAgo(3), priyaAddress);

		addBooking("b2", "u2", "w10", "mason", BookingStatus.ACCEPTED, 950,
			"Plastering for one bedroom wall, around 120 sq ft. Old plaster is coming off.",
			4, TimeSlot.AFTERNOON, hoursAgo(28), priyaAddress);

		// Completed but not paid yet: log in as Priya to try the payment flow
		addBooking("b3", "u2", "w10", "painter", BookingStatus.COMPLETED, 1900,
			"Paint the balcony walls and grill. Paint will be provided.",
			-6, TimeSlot.MORNING, daysAgo(8), priyaAddress);

		addBooking("b4", "u3", "w1", "electrician", BookingStatus.IN_PROGRESS, 700,
			"Inverter wiring for 3 rooms and a new MCB box.",
			0, TimeSlot.MORNING, hoursAgo(30), new String[] {"18, Lake View Apartments", "Domlur", "Bengaluru", "560071"});

		Booking b5 = addBooking("b5", "u4", "w1", "electrician", BookingStatus.COMPLETED, 700,
			"Kitchen wiring and 4 new sockets.",
			-10, TimeSlot.EVENING, daysAgo(11), new String[] {"7, Rose Villa", "HAL 2nd Stage", "Bengaluru", "560008"});
		b5.setReviewed(true);
		b5.setPaymentStatus(PaymentStatus.PAID);

		addBooking("b6", "u5", "w1", "electrician", BookingStatus.PENDING, 350,
			"New switch board installation in the kitchen. Board is already bought.",
			1, TimeSlot.EVENING, hoursAgo(1), new String[] {"203, Sai Residency", "Indiranagar", "Bengaluru", "560038"});

		for (Map.Entry<String, Booking> entry : bookings.entrySet()) {
			entry.setValue(bookingRepository.save(entry.getValue()));
		}
	}

	private Booking addBooking(String key, String customerKey, String workerKey, String categorySlug, BookingStatus status, int amount, String description, int daysFromToday, TimeSlot timeSlot, Instant createdAt, String[] address) {
		Booking booking = new Booking();
		booking.setCustomer(users.get(customerKey));
		booking.setWorker(workers.get(workerKey));
		booking.setCategory(categories.get(categorySlug));
		booking.setStatus(status);
		booking.setAmount(amount);
		booking.setDescription(description);
		booking.setScheduledDate(LocalDate.now().plusDays(daysFromToday));
		booking.setTimeSlot(timeSlot);
		booking.setAddressLine(address[0]);
		booking.setAddressArea(address[1]);
		booking.setAddressCity(address[2]);
		booking.setAddressPincode(address[3]);
		booking.setCancelReason("");
		booking.setReviewed(false);
		booking.setPaymentStatus(PaymentStatus.UNPAID);
		booking.setCreatedAt(createdAt);

		// Timeline: every step from "pending" up to the current status
		BookingStatus[] steps = {BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS, BookingStatus.COMPLETED};
		int hoursLater = 0;
		for (BookingStatus step : steps) {
			BookingStatusChange change = new BookingStatusChange();
			change.setBooking(booking);
			change.setStatus(step);
			change.setNote("");
			change.setChangedAt(createdAt.plus(hoursLater, ChronoUnit.HOURS));
			booking.getStatusHistory().add(change);
			if (step == status) {
				break;
			}
			hoursLater = hoursLater + 2;
		}

		bookings.put(key, booking);
		return booking;
	}

	// ---------- Reviews ----------

	private void addReviews() {
		addReview("b5", "w1", "u4", 5, "Ravi fixed the full kitchen wiring in 2 hours. Very neat work and explained everything.", 9);
		addReview(null, "w1", "u3", 5, "On time, polite and fair price. Will call again.", 20);
		addReview(null, "w1", "u5", 4, "Good work on the inverter. Came 30 minutes late but informed before.", 33);
		addReview(null, "w3", "u3", 5, "Best mason in the area. The plastering finish is very smooth.", 12);
		addReview(null, "w3", "u4", 5, "Built our compound wall in 4 days, exactly as promised.", 40);
		addReview(null, "w10", "u5", 5, "Repaired wall cracks and painted the same week. Saved me a lot of time.", 15);
		addReview(null, "w2", "u4", 4, "Fixed the leak quickly. Good behaviour.", 8);
	}

	/**
	 * bookingKey is null for older reviews whose bookings are not in the demo data.
	 */
	private void addReview(String bookingKey, String workerKey, String customerKey, int rating, String comment, int daysAgo) {
		Review review = new Review();
		review.setBooking(bookingKey == null ? null : bookings.get(bookingKey));
		review.setWorker(workers.get(workerKey));
		review.setCustomer(users.get(customerKey));
		review.setRating(rating);
		review.setComment(comment);
		review.setCreatedAt(daysAgo(daysAgo));
		reviewRepository.save(review);
	}

	// ---------- Payments ----------

	private void addPayments() {
		Payment payment = new Payment();
		payment.setBooking(bookings.get("b5"));
		payment.setCustomer(users.get("u4"));
		payment.setMethod(PaymentMethod.UPI);
		payment.setAmount(700);
		payment.setTransactionId("WC000000000001");
		payment.setDetails("UPI anita@okicici");
		payment.setPaidAt(daysAgo(10));
		paymentRepository.save(payment);
	}

	// ---------- Notifications ----------

	private void addNotifications() {
		addNotification("u2", "Booking accepted", "Manjunath Gowda accepted your Mason booking.", "/my-bookings", false, hoursAgo(20));
		addNotification("u2", "Job completed", "Your Painter job is completed. Please pay and rate Manjunath Gowda.", "/my-bookings", false, daysAgo(6));
		addNotification("u10", "New booking request", "Faizal Khan wants an Electrician tomorrow evening.", "/worker/dashboard", false, hoursAgo(1));
		addNotification("u10", "New 5-star review", "Anita Desai rated your work 5 stars.", "/worker/dashboard", true, daysAgo(9));
	}

	private void addNotification(String userKey, String title, String message, String link, boolean read, Instant createdAt) {
		Notification notification = new Notification();
		notification.setUser(users.get(userKey));
		notification.setTitle(title);
		notification.setMessage(message);
		notification.setLink(link);
		notification.setReadByUser(read);
		notification.setCreatedAt(createdAt);
		notificationRepository.save(notification);
	}

	// ---------- Time helpers ----------

	private Instant hoursAgo(int hours) {
		return Instant.now().minus(hours, ChronoUnit.HOURS);
	}

	private Instant daysAgo(int days) {
		return Instant.now().minus(days, ChronoUnit.DAYS);
	}
}
