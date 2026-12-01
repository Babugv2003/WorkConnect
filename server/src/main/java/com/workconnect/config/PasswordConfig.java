package com.workconnect.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 *
 * PasswordConfig
 * Passwords are never saved as plain text. BCrypt turns "demo123" into a long hash.
 * At login we compare the typed password with the hash using passwordEncoder.matches().
 *
 */

@Configuration
public class PasswordConfig {

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}
}
