package com.workconnect.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 *
 * Review
 * A customer review for a completed booking. One review per booking.
 *
 */

@Entity
@Table(name = "reviews")
public class Review {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@OneToOne
	@JoinColumn(name = "booking_id", unique = true)
	private Booking booking;

	@ManyToOne(optional = false)
	@JoinColumn(name = "customer_id", nullable = false)
	private User customer;

	@ManyToOne(optional = false)
	@JoinColumn(name = "worker_profile_id", nullable = false)
	private WorkerProfile worker;

	@Column(nullable = false)
	private int rating;

	@Column(length = 500)
	private String comment;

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

	public Booking getBooking() {
		return booking;
	}

	public void setBooking(Booking booking) {
		this.booking = booking;
	}

	public User getCustomer() {
		return customer;
	}

	public void setCustomer(User customer) {
		this.customer = customer;
	}

	public WorkerProfile getWorker() {
		return worker;
	}

	public void setWorker(WorkerProfile worker) {
		this.worker = worker;
	}

	public int getRating() {
		return rating;
	}

	public void setRating(int rating) {
		this.rating = rating;
	}

	public String getComment() {
		return comment;
	}

	public void setComment(String comment) {
		this.comment = comment;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(Instant createdAt) {
		this.createdAt = createdAt;
	}
}
