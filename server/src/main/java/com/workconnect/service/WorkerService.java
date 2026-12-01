package com.workconnect.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.PhotoRequest;
import com.workconnect.dto.WorkerProfileRequest;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.entity.Availability;
import com.workconnect.entity.Category;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.PortfolioPhoto;
import com.workconnect.entity.PriceType;
import com.workconnect.entity.Review;
import com.workconnect.entity.Role;
import com.workconnect.entity.User;
import com.workconnect.entity.VerificationStatus;
import com.workconnect.entity.WorkerProfile;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.CategoryRepository;
import com.workconnect.repository.ReviewRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * WorkerService
 * - search for customers (public)
 * - worker details page (public)
 * - "my profile" for the logged-in worker: edit details, availability, past work photos
 *
 * Search is done in Java instead of one big SQL query. With a few hundred workers
 * this is fast and much easier to read. When the app grows, move the filters into SQL.
 *
 */

@Service
public class WorkerService {

	private static final int MAX_PORTFOLIO = 12;

	// Everyday words people type, mapped to the trade that fixes them ("fan" -> electrician)
	private static final Map<String, List<String>> PROBLEM_WORDS = new HashMap<>();

	static {
		PROBLEM_WORDS.put("electrician", List.of("fan", "light", "switch", "wiring", "wire", "socket", "mcb", "inverter", "power", "electric"));
		PROBLEM_WORDS.put("plumber", List.of("tap", "leak", "leaking", "drain", "pipe", "tank", "water", "geyser", "toilet", "sink"));
		PROBLEM_WORDS.put("mason", List.of("wall", "crack", "plaster", "cement", "brick", "floor", "flooring", "tiles"));
		PROBLEM_WORDS.put("carpenter", List.of("wardrobe", "door", "furniture", "wood", "bed", "cupboard", "table"));
		PROBLEM_WORDS.put("painter", List.of("paint", "painting", "colour", "color", "damp", "texture"));
		PROBLEM_WORDS.put("welder", List.of("gate", "grill", "shed", "iron", "weld", "frame"));
		PROBLEM_WORDS.put("ac-repair", List.of("ac", "cooling", "aircon", "air"));
		PROBLEM_WORDS.put("cleaner", List.of("clean", "cleaning", "deep", "sofa", "carpet", "kitchen"));
	}

	// Small words that don't help the search ("my fan is not working" -> "fan")
	private static final Set<String> STOP_WORDS = Set.of("not", "the", "and", "for", "my", "is", "new", "a", "an", "in", "of", "working", "repair", "service", "fix");

	private final WorkerProfileRepository workerProfileRepository;

	private final CategoryRepository categoryRepository;

	private final ReviewRepository reviewRepository;

	private final AuthService authService;

	private final FileStorageService fileStorageService;

	private final DtoMapper mapper;

	public WorkerService(WorkerProfileRepository workerProfileRepository, CategoryRepository categoryRepository, ReviewRepository reviewRepository, AuthService authService, FileStorageService fileStorageService, DtoMapper mapper) {
		this.workerProfileRepository = workerProfileRepository;
		this.categoryRepository = categoryRepository;
		this.reviewRepository = reviewRepository;
		this.authService = authService;
		this.fileStorageService = fileStorageService;
		this.mapper = mapper;
	}

	// ==================== Public ====================

	@Transactional(readOnly = true)
	public List<WorkerResponse> search(String categorySlug, String city, String text, double minRating, int maxPrice, boolean availableOnly, String sort) {
		String cityText = city == null ? "" : city.trim().toLowerCase();
		List<String> searchWords = getSearchWords(text);

		List<WorkerProfile> matches = new ArrayList<>();
		for (WorkerProfile worker : workerProfileRepository.findByVerificationStatus(VerificationStatus.APPROVED)) {
			if (worker.getUser().isBlocked()) {
				continue;
			}
			if (!hasCategory(worker, categorySlug)) {
				continue;
			}
			if (!isInCity(worker, cityText)) {
				continue;
			}
			if (!matchesWords(worker, searchWords)) {
				continue;
			}
			if (worker.getRatingAvg() < minRating) {
				continue;
			}
			if (maxPrice > 0 && worker.getPriceAmount() > maxPrice) {
				continue;
			}
			if (availableOnly && worker.getAvailability() != Availability.AVAILABLE) {
				continue;
			}
			matches.add(worker);
		}

		matches.sort(getSorter(sort));

		List<WorkerResponse> result = new ArrayList<>();
		for (WorkerProfile worker : matches) {
			result.add(mapper.toWorker(worker));
		}
		return result;
	}

	@Transactional(readOnly = true)
	public WorkerResponse getDetails(Long workerId) {
		WorkerProfile worker = workerProfileRepository.findById(workerId)
			.orElseThrow(() -> ApiException.notFound("Worker not found"));

		boolean visible = worker.getVerificationStatus() == VerificationStatus.APPROVED && !worker.getUser().isBlocked();
		if (!visible) {
			throw ApiException.notFound("Worker not found");
		}

		List<Review> reviews = reviewRepository.findByWorkerIdOrderByCreatedAtDesc(workerId);
		return mapper.toWorker(worker, reviews);
	}

	// ==================== Logged-in worker ====================

	@Transactional(readOnly = true)
	public WorkerResponse getMyProfile(HttpServletRequest request) {
		return mapper.toWorker(getMyWorkerProfile(request));
	}

	@Transactional
	public WorkerResponse updateMyProfile(WorkerProfileRequest changes, HttpServletRequest request) {
		WorkerProfile worker = getMyWorkerProfile(request);

		// Only change the fields that were sent
		if (changes.categoryIds() != null) {
			List<Category> categories = new ArrayList<>();
			for (String categoryId : changes.categoryIds()) {
				Category category = categoryRepository.findById(Long.valueOf(categoryId))
					.orElseThrow(() -> ApiException.badRequest("Unknown category"));
				categories.add(category);
			}
			worker.getCategories().clear();
			worker.getCategories().addAll(categories);
		}
		if (changes.experienceYears() != null) {
			worker.setExperienceYears(changes.experienceYears());
		}
		if (changes.city() != null) {
			worker.setCity(changes.city().trim());
		}
		if (changes.area() != null) {
			worker.setArea(changes.area().trim());
		}
		if (changes.pincode() != null) {
			worker.setPincode(changes.pincode().trim());
		}
		if (changes.serviceRadiusKm() != null) {
			worker.setServiceRadiusKm(changes.serviceRadiusKm());
		}
		if (changes.priceType() != null) {
			worker.setPriceType(EnumText.fromText(PriceType.class, changes.priceType(), "priceType"));
		}
		if (changes.priceAmount() != null) {
			worker.setPriceAmount(changes.priceAmount());
		}
		if (changes.languages() != null) {
			worker.getLanguages().clear();
			worker.getLanguages().addAll(changes.languages());
		}
		if (changes.description() != null) {
			worker.setDescription(changes.description().trim());
		}
		if (changes.workingDays() != null) {
			worker.getWorkingDays().clear();
			worker.getWorkingDays().addAll(changes.workingDays());
		}

		// A rejected worker who edits the profile goes back to the review queue
		if (worker.getVerificationStatus() == VerificationStatus.REJECTED) {
			worker.setVerificationStatus(VerificationStatus.PENDING);
			worker.setRejectionReason("");
		}

		return mapper.toWorker(workerProfileRepository.save(worker));
	}

	@Transactional
	public WorkerResponse updateMyAvailability(String availability, HttpServletRequest request) {
		WorkerProfile worker = getMyWorkerProfile(request);
		worker.setAvailability(EnumText.fromText(Availability.class, availability, "availability"));
		return mapper.toWorker(workerProfileRepository.save(worker));
	}

	@Transactional
	public WorkerResponse addPortfolioPhoto(PhotoRequest photoRequest, HttpServletRequest request) {
		WorkerProfile worker = getMyWorkerProfile(request);
		if (worker.getPortfolio().size() >= MAX_PORTFOLIO) {
			throw ApiException.badRequest("You can add up to " + MAX_PORTFOLIO + " photos. Remove one first.");
		}

		String url = fileStorageService.savePhoto(photoRequest.url(), "portfolio");

		String title = photoRequest.title() == null ? "" : photoRequest.title().trim();
		if (title.isEmpty()) {
			title = "My work";
		}
		if (title.length() > 60) {
			title = title.substring(0, 60);
		}

		PortfolioPhoto photo = new PortfolioPhoto();
		photo.setWorker(worker);
		photo.setTitle(title);
		photo.setUrl(url);
		worker.getPortfolio().add(photo);
		return mapper.toWorker(workerProfileRepository.save(worker));
	}

	@Transactional
	public WorkerResponse removePortfolioPhoto(Long photoId, HttpServletRequest request) {
		WorkerProfile worker = getMyWorkerProfile(request);

		PortfolioPhoto photoToRemove = null;
		for (PortfolioPhoto photo : worker.getPortfolio()) {
			if (photo.getId().equals(photoId)) {
				photoToRemove = photo;
			}
		}
		if (photoToRemove == null) {
			throw ApiException.notFound("Photo not found");
		}

		worker.getPortfolio().remove(photoToRemove);
		fileStorageService.deletePhoto(photoToRemove.getUrl());
		return mapper.toWorker(workerProfileRepository.save(worker));
	}

	public WorkerProfile getMyWorkerProfile(HttpServletRequest request) {
		User user = authService.requireRole(request, Role.WORKER);
		return workerProfileRepository.findByUserId(user.getId())
			.orElseThrow(() -> ApiException.notFound("Profile not found"));
	}

	// ==================== Search helpers ====================

	private boolean hasCategory(WorkerProfile worker, String categorySlug) {
		if (categorySlug == null || categorySlug.isBlank()) {
			return true;
		}
		for (Category category : worker.getCategories()) {
			if (category.getSlug().equals(categorySlug)) {
				return true;
			}
		}
		return false;
	}

	/**
	 * The city box accepts a city, an area or the start of a pincode.
	 */
	private boolean isInCity(WorkerProfile worker, String cityText) {
		if (cityText.isEmpty()) {
			return true;
		}
		String city = worker.getCity() == null ? "" : worker.getCity().toLowerCase();
		String area = worker.getArea() == null ? "" : worker.getArea().toLowerCase();
		String pincode = worker.getPincode() == null ? "" : worker.getPincode();
		return city.contains(cityText) || area.contains(cityText) || pincode.startsWith(cityText);
	}

	private List<String> getSearchWords(String text) {
		List<String> words = new ArrayList<>();
		if (text == null) {
			return words;
		}
		for (String word : Arrays.asList(text.trim().toLowerCase().split("\\s+"))) {
			if (!word.isEmpty() && !STOP_WORDS.contains(word)) {
				words.add(word);
			}
		}
		return words;
	}

	/**
	 * A worker matches if ANY search word is in their name, area, description, trade name,
	 * or in the everyday words for their trade.
	 */
	private boolean matchesWords(WorkerProfile worker, List<String> words) {
		if (words.isEmpty()) {
			return true;
		}

		StringBuilder textAboutWorker = new StringBuilder();
		textAboutWorker.append(worker.getUser().getName()).append(' ');
		textAboutWorker.append(worker.getArea()).append(' ');
		textAboutWorker.append(worker.getCity()).append(' ');
		textAboutWorker.append(worker.getDescription()).append(' ');

		List<String> tradeWords = new ArrayList<>();
		for (Category category : worker.getCategories()) {
			textAboutWorker.append(category.getName()).append(' ');
			List<String> wordsForTrade = PROBLEM_WORDS.get(category.getSlug());
			if (wordsForTrade != null) {
				tradeWords.addAll(wordsForTrade);
			}
		}
		String haystack = textAboutWorker.toString().toLowerCase();

		for (String word : words) {
			if (haystack.contains(word) || tradeWords.contains(word)) {
				return true;
			}
		}
		return false;
	}

	private Comparator<WorkerProfile> getSorter(String sort) {
		Comparator<WorkerProfile> byRating = Comparator.comparingDouble(WorkerProfile::getRatingAvg)
			.thenComparingInt(WorkerProfile::getRatingCount)
			.reversed();

		if ("priceLow".equals(sort)) {
			return Comparator.comparingInt(WorkerProfile::getPriceAmount);
		}
		if ("priceHigh".equals(sort)) {
			return Comparator.comparingInt(WorkerProfile::getPriceAmount).reversed();
		}
		if ("experience".equals(sort)) {
			return Comparator.comparingInt(WorkerProfile::getExperienceYears).reversed();
		}
		return byRating;
	}
}
