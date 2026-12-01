package com.workconnect.controller;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.AvailabilityRequest;
import com.workconnect.dto.PhotoRequest;
import com.workconnect.dto.WorkerProfileRequest;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.service.WorkerService;

/**
 *
 * WorkerController
 * GET    /api/workers?category=plumber&city=Pune&q=leak&minRating=4&maxPrice=500&availableOnly=true&sort=rating
 * GET    /api/workers/{id}
 *
 * For the logged-in worker:
 * GET    /api/workers/me
 * PUT    /api/workers/me
 * PATCH  /api/workers/me/availability
 * POST   /api/workers/me/portfolio
 * DELETE /api/workers/me/portfolio/{photoId}
 *
 */

@RestController
@RequestMapping("/api/workers")
public class WorkerController {

	private final WorkerService workerService;

	public WorkerController(WorkerService workerService) {
		this.workerService = workerService;
	}

	@GetMapping
	public List<WorkerResponse> search(
		@RequestParam(defaultValue = "") String category,
		@RequestParam(defaultValue = "") String city,
		@RequestParam(defaultValue = "") String q,
		@RequestParam(defaultValue = "0") double minRating,
		@RequestParam(defaultValue = "0") int maxPrice,
		@RequestParam(defaultValue = "false") boolean availableOnly,
		@RequestParam(defaultValue = "rating") String sort
	) {
		return workerService.search(category, city, q, minRating, maxPrice, availableOnly, sort);
	}

	// "me" is matched before "{workerId}" because Spring prefers the exact path
	@GetMapping("/me")
	public WorkerResponse getMyProfile(HttpServletRequest httpRequest) {
		return workerService.getMyProfile(httpRequest);
	}

	@PutMapping("/me")
	public WorkerResponse updateMyProfile(@RequestBody WorkerProfileRequest request, HttpServletRequest httpRequest) {
		return workerService.updateMyProfile(request, httpRequest);
	}

	@PatchMapping("/me/availability")
	public WorkerResponse updateMyAvailability(@Valid @RequestBody AvailabilityRequest request, HttpServletRequest httpRequest) {
		return workerService.updateMyAvailability(request.availability(), httpRequest);
	}

	@PostMapping("/me/portfolio")
	public WorkerResponse addPortfolioPhoto(@Valid @RequestBody PhotoRequest request, HttpServletRequest httpRequest) {
		return workerService.addPortfolioPhoto(request, httpRequest);
	}

	@DeleteMapping("/me/portfolio/{photoId}")
	public WorkerResponse removePortfolioPhoto(@PathVariable Long photoId, HttpServletRequest httpRequest) {
		return workerService.removePortfolioPhoto(photoId, httpRequest);
	}

	@GetMapping("/{workerId}")
	public WorkerResponse getDetails(@PathVariable Long workerId) {
		return workerService.getDetails(workerId);
	}
}
