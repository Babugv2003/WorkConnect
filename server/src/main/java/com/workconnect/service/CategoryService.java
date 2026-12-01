package com.workconnect.service;

import java.util.ArrayList;
import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workconnect.dto.CategoryRequest;
import com.workconnect.dto.CategoryResponse;
import com.workconnect.entity.Category;
import com.workconnect.entity.Role;
import com.workconnect.exception.ApiException;
import com.workconnect.repository.CategoryRepository;
import com.workconnect.repository.WorkerProfileRepository;

/**
 *
 * CategoryService
 * Everyone can list categories. Only the admin can add or delete them.
 *
 */

@Service
public class CategoryService {

	private static final String[] COLORS = {"#FFC233", "#5AA9FF", "#FF8A5B", "#B884FF", "#7BD389", "#5BD8D0", "#FF6B6B"};

	private final CategoryRepository categoryRepository;

	private final WorkerProfileRepository workerProfileRepository;

	private final AuthService authService;

	private final DtoMapper mapper;

	public CategoryService(CategoryRepository categoryRepository, WorkerProfileRepository workerProfileRepository, AuthService authService, DtoMapper mapper) {
		this.categoryRepository = categoryRepository;
		this.workerProfileRepository = workerProfileRepository;
		this.authService = authService;
		this.mapper = mapper;
	}

	@Transactional(readOnly = true)
	public List<CategoryResponse> getAll() {
		List<CategoryResponse> result = new ArrayList<>();
		for (Category category : categoryRepository.findAllByOrderByIdAsc()) {
			result.add(mapper.toCategory(category));
		}
		return result;
	}

	@Transactional
	public CategoryResponse add(CategoryRequest request, HttpServletRequest httpRequest) {
		authService.requireRole(httpRequest, Role.ADMIN);
		String name = request.name().trim();
		if (categoryRepository.existsByNameIgnoreCase(name)) {
			throw ApiException.conflict("\"" + name + "\" already exists");
		}

		Category category = new Category();
		category.setName(name);
		category.setSlug(toSlug(name));
		category.setIcon(request.icon() == null || request.icon().isBlank() ? "tool" : request.icon());
		category.setColor(COLORS[(int) (categoryRepository.count() % COLORS.length)]);
		return mapper.toCategory(categoryRepository.save(category));
	}

	@Transactional
	public String delete(Long categoryId, HttpServletRequest httpRequest) {
		authService.requireRole(httpRequest, Role.ADMIN);
		Category category = categoryRepository.findById(categoryId)
			.orElseThrow(() -> ApiException.notFound("Category not found"));

		if (workerProfileRepository.existsByCategoriesContaining(category)) {
			throw ApiException.badRequest("Workers are using this category. Remove it from their profiles first.");
		}
		categoryRepository.delete(category);
		return DtoMapper.idText(categoryId);
	}

	/**
	 * "AC Repair" -> "ac-repair"
	 */
	public static String toSlug(String name) {
		String slug = name.trim().toLowerCase().replaceAll("[^a-z0-9]+", "-");
		if (slug.startsWith("-")) {
			slug = slug.substring(1);
		}
		if (slug.endsWith("-")) {
			slug = slug.substring(0, slug.length() - 1);
		}
		return slug;
	}
}
