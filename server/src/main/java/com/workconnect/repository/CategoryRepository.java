package com.workconnect.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Category;

/**
 *
 * CategoryRepository
 *
 */

public interface CategoryRepository extends JpaRepository<Category, Long> {

	List<Category> findAllByOrderByIdAsc();

	Optional<Category> findBySlug(String slug);

	boolean existsByNameIgnoreCase(String name);
}
