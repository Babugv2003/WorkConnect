package com.workconnect.security;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 *
 * AuthFilter
 * Runs before every request. If the request has a header
 *   Authorization: Bearer <token>
 * and the token is valid, it stores the user id on the request.
 * Services then read it with AuthService.getCurrentUser(request).
 *
 * This filter never blocks a request by itself: public pages (search, worker profiles)
 * work without a token. Each service decides who is allowed to do what.
 *
 */

@Component
public class AuthFilter extends OncePerRequestFilter {

	public static final String USER_ID_ATTRIBUTE = "currentUserId";

	private static final String BEARER_PREFIX = "Bearer ";

	private final JwtService jwtService;

	public AuthFilter(JwtService jwtService) {
		this.jwtService = jwtService;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
		String header = request.getHeader("Authorization");
		if (header != null && header.startsWith(BEARER_PREFIX)) {
			String token = header.substring(BEARER_PREFIX.length());
			Long userId = jwtService.readUserId(token);
			if (userId != null) {
				request.setAttribute(USER_ID_ATTRIBUTE, userId);
			}
		}
		filterChain.doFilter(request, response);
	}
}
