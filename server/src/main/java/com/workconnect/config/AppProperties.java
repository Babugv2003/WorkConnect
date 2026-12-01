package com.workconnect.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 *
 * AppProperties
 * Reads the "app.*" settings from application.properties, for example:
 *   app.jwt.secret=...
 *   app.frontend-url=http://localhost:3000
 *
 */

@ConfigurationProperties(prefix = "app")
public class AppProperties {

	private final Jwt jwt = new Jwt();

	private String frontendUrl = "http://localhost:3000";

	private String uploadFolder = "uploads";

	private String publicUrl = "http://localhost:8080";

	public Jwt getJwt() {
		return jwt;
	}

	public String getFrontendUrl() {
		return frontendUrl;
	}

	public void setFrontendUrl(String frontendUrl) {
		this.frontendUrl = frontendUrl;
	}

	public String getUploadFolder() {
		return uploadFolder;
	}

	public void setUploadFolder(String uploadFolder) {
		this.uploadFolder = uploadFolder;
	}

	public String getPublicUrl() {
		return publicUrl;
	}

	public void setPublicUrl(String publicUrl) {
		this.publicUrl = publicUrl;
	}

	/**
	 * Settings for login tokens: app.jwt.secret and app.jwt.valid-hours
	 */
	public static class Jwt {

		private String secret = "";

		private int validHours = 168;

		public String getSecret() {
			return secret;
		}

		public void setSecret(String secret) {
			this.secret = secret;
		}

		public int getValidHours() {
			return validHours;
		}

		public void setValidHours(int validHours) {
			this.validHours = validHours;
		}
	}
}
