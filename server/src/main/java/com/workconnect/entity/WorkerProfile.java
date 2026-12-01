package com.workconnect.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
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
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/**
 *
 * WorkerProfile
 * Extra details for a user with role WORKER.
 * Relations: one User, many Categories, many PortfolioPhotos.
 * ratingAvg / ratingCount are updated when a review is added, so search can sort quickly.
 *
 */

@Entity
@Table(name = "worker_profiles")
public class WorkerProfile {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@OneToOne(optional = false)
	@JoinColumn(name = "user_id", nullable = false, unique = true)
	private User user;

	@ManyToMany
	@JoinTable(name = "worker_categories", joinColumns = @JoinColumn(name = "worker_profile_id"), inverseJoinColumns = @JoinColumn(name = "category_id"))
	private List<Category> categories = new ArrayList<>();

	private int experienceYears;

	@Column(length = 60)
	private String city;

	@Column(length = 80)
	private String area;

	@Column(length = 6)
	private String pincode;

	private int serviceRadiusKm;

	@Enumerated(EnumType.STRING)
	@Column(length = 10)
	private PriceType priceType;

	private int priceAmount;

	@ElementCollection
	@CollectionTable(name = "worker_languages", joinColumns = @JoinColumn(name = "worker_profile_id"))
	@Column(name = "language", length = 30)
	private List<String> languages = new ArrayList<>();

	@Column(length = 1000)
	private String description;

	// Short day names: mon, tue, wed ...
	@ElementCollection
	@CollectionTable(name = "worker_working_days", joinColumns = @JoinColumn(name = "worker_profile_id"))
	@Column(name = "day_name", length = 3)
	private List<String> workingDays = new ArrayList<>();

	@Enumerated(EnumType.STRING)
	@Column(length = 15)
	private Availability availability;

	@Enumerated(EnumType.STRING)
	@Column(length = 15)
	private VerificationStatus verificationStatus;

	@Column(length = 300)
	private String rejectionReason;

	private double ratingAvg;

	private int ratingCount;

	private int completedJobs;

	private long totalEarnings;

	// Photos of past work. Removing a photo from this list deletes its row (orphanRemoval).
	@OneToMany(mappedBy = "worker", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("id ASC")
	private List<PortfolioPhoto> portfolio = new ArrayList<>();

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

	public List<Category> getCategories() {
		return categories;
	}

	public void setCategories(List<Category> categories) {
		this.categories = categories;
	}

	public int getExperienceYears() {
		return experienceYears;
	}

	public void setExperienceYears(int experienceYears) {
		this.experienceYears = experienceYears;
	}

	public String getCity() {
		return city;
	}

	public void setCity(String city) {
		this.city = city;
	}

	public String getArea() {
		return area;
	}

	public void setArea(String area) {
		this.area = area;
	}

	public String getPincode() {
		return pincode;
	}

	public void setPincode(String pincode) {
		this.pincode = pincode;
	}

	public int getServiceRadiusKm() {
		return serviceRadiusKm;
	}

	public void setServiceRadiusKm(int serviceRadiusKm) {
		this.serviceRadiusKm = serviceRadiusKm;
	}

	public PriceType getPriceType() {
		return priceType;
	}

	public void setPriceType(PriceType priceType) {
		this.priceType = priceType;
	}

	public int getPriceAmount() {
		return priceAmount;
	}

	public void setPriceAmount(int priceAmount) {
		this.priceAmount = priceAmount;
	}

	public List<String> getLanguages() {
		return languages;
	}

	public void setLanguages(List<String> languages) {
		this.languages = languages;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public List<String> getWorkingDays() {
		return workingDays;
	}

	public void setWorkingDays(List<String> workingDays) {
		this.workingDays = workingDays;
	}

	public Availability getAvailability() {
		return availability;
	}

	public void setAvailability(Availability availability) {
		this.availability = availability;
	}

	public VerificationStatus getVerificationStatus() {
		return verificationStatus;
	}

	public void setVerificationStatus(VerificationStatus verificationStatus) {
		this.verificationStatus = verificationStatus;
	}

	public String getRejectionReason() {
		return rejectionReason;
	}

	public void setRejectionReason(String rejectionReason) {
		this.rejectionReason = rejectionReason;
	}

	public double getRatingAvg() {
		return ratingAvg;
	}

	public void setRatingAvg(double ratingAvg) {
		this.ratingAvg = ratingAvg;
	}

	public int getRatingCount() {
		return ratingCount;
	}

	public void setRatingCount(int ratingCount) {
		this.ratingCount = ratingCount;
	}

	public int getCompletedJobs() {
		return completedJobs;
	}

	public void setCompletedJobs(int completedJobs) {
		this.completedJobs = completedJobs;
	}

	public long getTotalEarnings() {
		return totalEarnings;
	}

	public void setTotalEarnings(long totalEarnings) {
		this.totalEarnings = totalEarnings;
	}

	public List<PortfolioPhoto> getPortfolio() {
		return portfolio;
	}

	public void setPortfolio(List<PortfolioPhoto> portfolio) {
		this.portfolio = portfolio;
	}
}
