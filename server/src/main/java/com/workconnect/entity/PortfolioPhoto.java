package com.workconnect.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 *
 * PortfolioPhoto
 * One photo of past work on a worker profile.
 * url is empty for demo data (the app then shows a stock photo); tone is the background colour shown while loading.
 *
 */

@Entity
@Table(name = "portfolio_photos")
public class PortfolioPhoto {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "worker_profile_id", nullable = false)
	private WorkerProfile worker;

	@Column(length = 60)
	private String title;

	@Column(length = 500)
	private String url;

	@Column(length = 10)
	private String tone;

	// ---------- Getters and setters ----------

	public Long getId() {
		return id;
	}

	public WorkerProfile getWorker() {
		return worker;
	}

	public void setWorker(WorkerProfile worker) {
		this.worker = worker;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getUrl() {
		return url;
	}

	public void setUrl(String url) {
		this.url = url;
	}

	public String getTone() {
		return tone;
	}

	public void setTone(String tone) {
		this.tone = tone;
	}
}
