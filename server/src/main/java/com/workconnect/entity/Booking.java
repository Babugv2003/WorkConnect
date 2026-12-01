package com.workconnect.entity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 *
 * Booking
 * A job request from a customer to a worker.
 * The address is stored in four simple columns instead of a separate table.
 * status changes only through BookingService, which checks BookingStatus.canChange().
 *
 */

@Entity
@Table(name = "bookings")
public class Booking {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "customer_id", nullable = false)
	private User customer;

	@ManyToOne(optional = false)
	@JoinColumn(name = "worker_profile_id", nullable = false)
	private WorkerProfile worker;

	@ManyToOne(optional = false)
	@JoinColumn(name = "category_id", nullable = false)
	private Category category;

	@Column(nullable = false, length = 500)
	private String description;

	@Column(nullable = false)
	private LocalDate scheduledDate;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 15)
	private TimeSlot timeSlot;

	@Column(nullable = false, length = 200)
	private String addressLine;

	@Column(length = 80)
	private String addressArea;

	@Column(nullable = false, length = 60)
	private String addressCity;

	@Column(nullable = false, length = 6)
	private String addressPincode;

	// Estimated price when booked; the worker can set the final bill when completing
	private int amount;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 15)
	private BookingStatus status;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 10)
	private PaymentStatus paymentStatus;

	@Column(length = 300)
	private String cancelReason;

	private boolean reviewed;

	@Column(nullable = false)
	private Instant createdAt;

	@OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("changedAt ASC")
	private List<BookingStatusChange> statusHistory = new ArrayList<>();

	// Photos of the problem attached by the customer
	@OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("id ASC")
	private List<BookingPhoto> photos = new ArrayList<>();

	// Runs automatically just before the row is first saved
	@PrePersist
	public void beforeFirstSave() {
		if (createdAt == null) {
			createdAt = Instant.now();
		}
		if (paymentStatus == null) {
			paymentStatus = PaymentStatus.UNPAID;
		}
	}

	// ---------- Getters and setters ----------

	public Long getId() {
		return id;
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

	public Category getCategory() {
		return category;
	}

	public void setCategory(Category category) {
		this.category = category;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public LocalDate getScheduledDate() {
		return scheduledDate;
	}

	public void setScheduledDate(LocalDate scheduledDate) {
		this.scheduledDate = scheduledDate;
	}

	public TimeSlot getTimeSlot() {
		return timeSlot;
	}

	public void setTimeSlot(TimeSlot timeSlot) {
		this.timeSlot = timeSlot;
	}

	public String getAddressLine() {
		return addressLine;
	}

	public void setAddressLine(String addressLine) {
		this.addressLine = addressLine;
	}

	public String getAddressArea() {
		return addressArea;
	}

	public void setAddressArea(String addressArea) {
		this.addressArea = addressArea;
	}

	public String getAddressCity() {
		return addressCity;
	}

	public void setAddressCity(String addressCity) {
		this.addressCity = addressCity;
	}

	public String getAddressPincode() {
		return addressPincode;
	}

	public void setAddressPincode(String addressPincode) {
		this.addressPincode = addressPincode;
	}

	public int getAmount() {
		return amount;
	}

	public void setAmount(int amount) {
		this.amount = amount;
	}

	public BookingStatus getStatus() {
		return status;
	}

	public void setStatus(BookingStatus status) {
		this.status = status;
	}

	public PaymentStatus getPaymentStatus() {
		return paymentStatus;
	}

	public void setPaymentStatus(PaymentStatus paymentStatus) {
		this.paymentStatus = paymentStatus;
	}

	public String getCancelReason() {
		return cancelReason;
	}

	public void setCancelReason(String cancelReason) {
		this.cancelReason = cancelReason;
	}

	public boolean isReviewed() {
		return reviewed;
	}

	public void setReviewed(boolean reviewed) {
		this.reviewed = reviewed;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(Instant createdAt) {
		this.createdAt = createdAt;
	}

	public List<BookingStatusChange> getStatusHistory() {
		return statusHistory;
	}

	public void setStatusHistory(List<BookingStatusChange> statusHistory) {
		this.statusHistory = statusHistory;
	}

	public List<BookingPhoto> getPhotos() {
		return photos;
	}

	public void setPhotos(List<BookingPhoto> photos) {
		this.photos = photos;
	}
}
