package com.workconnect.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.workconnect.entity.Role;
import com.workconnect.entity.User;

/**
 *
 * UserRepository
 * JpaRepository already gives: findAll(), findById(), save(), delete(), count() ...
 * Spring writes the SQL for the extra methods below from their names.
 *
 */

public interface UserRepository extends JpaRepository<User, Long> {

	// SELECT * FROM users WHERE phone = ?
	Optional<User> findByPhone(String phone);

	boolean existsByPhone(String phone);

	boolean existsByEmailAndIdNot(String email, Long id);

	long countByRole(Role role);

	List<User> findByRoleNotOrderByCreatedAtDesc(Role role);
}
