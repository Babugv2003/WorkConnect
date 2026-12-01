package com.workconnect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import com.workconnect.config.AppProperties;

/**
 *
 * Starting point of the backend.
 * Run this class (the green Run button in VS Code) to start the API on http://localhost:8080
 *
 */

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class WorkconnectApplication {

	public static void main(String[] args) {
		SpringApplication.run(WorkconnectApplication.class, args);
	}
}
