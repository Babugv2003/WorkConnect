package com.workconnect.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 *
 * Notification
 * An in-app message for one user, e.g. "Booking accepted".
 *
 */

@Entity
@Table(name = "notifications")
public class Notification {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(nullable = false, length = 100)
	private String title;

	@Column(length = 300)
	private String message;

	@Column(length = 120)
	private String link;

	@Column(name = "is_read", nullable = false)
	private boolean readByUser;

	@Column(nullable = false)
	private Instant createdAt;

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

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public String getLink() {
		return link;
	}

	public void setLink(String link) {
		this.link = link;
	}

	public boolean isReadByUser() {
		return readByUser;
	}

	public void setReadByUser(boolean readByUser) {
		this.readByUser = readByUser;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(Instant createdAt) {
		this.createdAt = createdAt;
	}
}
