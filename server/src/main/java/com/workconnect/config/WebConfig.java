package com.workconnect.config;

import java.nio.file.Path;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 *
 * WebConfig
 * 1. CORS: allows the React app (localhost:3000) to call this API (localhost:8080).
 *    Browsers block calls between different addresses unless the server allows them.
 * 2. Serves uploaded photos: a file saved as uploads/avatars/abc.jpg
 *    can be opened at http://localhost:8080/uploads/avatars/abc.jpg
 *
 */

@Configuration
public class WebConfig implements WebMvcConfigurer {

	private final AppProperties appProperties;

	public WebConfig(AppProperties appProperties) {
		this.appProperties = appProperties;
	}

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/api/**")
			.allowedOrigins(appProperties.getFrontendUrl())
			.allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
			.allowedHeaders("*");
	}

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		String folder = Path.of(appProperties.getUploadFolder()).toAbsolutePath().toUri().toString();
		registry.addResourceHandler("/uploads/**").addResourceLocations(folder);
	}
}
