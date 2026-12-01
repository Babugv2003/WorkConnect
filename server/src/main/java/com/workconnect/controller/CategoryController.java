package com.workconnect.controller;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.CategoryRequest;
import com.workconnect.dto.CategoryResponse;
import com.workconnect.service.CategoryService;

/**
 *
 * CategoryController
 * GET    /api/categories          everyone
 * POST   /api/categories          admin
 * DELETE /api/categories/{id}     admin
 *
 */

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

	private final CategoryService categoryService;

	public CategoryController(CategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@GetMapping
	public List<CategoryResponse> getAll() {
		return categoryService.getAll();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public CategoryResponse add(@Valid @RequestBody CategoryRequest request, HttpServletRequest httpRequest) {
		return categoryService.add(request, httpRequest);
	}

	@DeleteMapping("/{categoryId}")
	public String delete(@PathVariable Long categoryId, HttpServletRequest httpRequest) {
		return categoryService.delete(categoryId, httpRequest);
	}
}
