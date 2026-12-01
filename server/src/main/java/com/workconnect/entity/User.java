package com.workconnect.entity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 *
 * User
 * Every account: customer, worker or admin.
 * Worker-only details are in WorkerProfile (one user has at most one profile).
 * The password is stored as a BCrypt hash, never as plain text.
 *
 */

@Entity
@Table(name = "users")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 60)
	private String name;

	@Column(nullable = false, unique = true, length = 10)
	private String phone;

	@Column(length = 120)
	private String email;

	@Column(nullable = false)
	private String passwordHash;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private Role role;

	@Column(nullable = false)
	private boolean blocked;

	@Column(length = 500)
	private String avatarUrl;

	@Column(nullable = false)
	private Instant createdAt;

	// Workers this customer saved with the heart button (ids of WorkerProfile), oldest first
	@ElementCollection
	@CollectionTable(name = "user_saved_workers", joinColumns = @JoinColumn(name = "user_id"))
	@Column(name = "worker_profile_id")
	@OrderColumn(name = "position")
	private List<Long> savedWorkerIds = new ArrayList<>();

	// Runs automatically just before the row is first saved
	@PrePersist
	public void beforeFirstSave() {
		if (createdAt == null) {
			createdAt = Instant.now();
		}
	}

	// ---------- Getters and setters ----------

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getPhone() {
		return phone;
	}

	public void setPhone(String phone) {
		this.phone = phone;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public void setPasswordHash(String passwordHash) {
		this.passwordHash = passwordHash;
	}

	public Role getRole() {
		return role;
	}

	public void setRole(Role role) {
		this.role = role;
	}

	public boolean isBlocked() {
		return blocked;
	}

	public void setBlocked(boolean blocked) {
		this.blocked = blocked;
	}

	public String getAvatarUrl() {
		return avatarUrl;
	}

	public void setAvatarUrl(String avatarUrl) {
		this.avatarUrl = avatarUrl;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(Instant createdAt) {
		this.createdAt = createdAt;
	}

	public List<Long> getSavedWorkerIds() {
		return savedWorkerIds;
	}

	public void setSavedWorkerIds(List<Long> savedWorkerIds) {
		this.savedWorkerIds = savedWorkerIds;
	}
}
