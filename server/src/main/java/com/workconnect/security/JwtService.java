package com.workconnect.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.workconnect.config.AppProperties;
import com.workconnect.entity.EnumText;
import com.workconnect.entity.User;

/**
 *
 * JwtService
 * Creates and checks login tokens (JWT = JSON Web Token).
 *
 * A token has 3 parts separated by dots:   header.payload.signature
 *   header    = {"alg":"HS256","typ":"JWT"}                  (base64url)
 *   payload   = {"sub":"12","role":"customer","exp":1767...}  (base64url)
 *   signature = HMAC-SHA256(header + "." + payload, secret)   (base64url)
 *
 * Anyone can read the payload, but nobody can change it without the secret,
 * because the signature would no longer match. That is how we trust "sub" (the user id).
 *
 */

@Service
public class JwtService {

	private static final String ALGORITHM = "HmacSHA256";

	private final byte[] secret;

	private final int validHours;

	private final ObjectMapper objectMapper;

	public JwtService(AppProperties appProperties, ObjectMapper objectMapper) {
		this.secret = appProperties.getJwt().getSecret().getBytes(StandardCharsets.UTF_8);
		this.validHours = appProperties.getJwt().getValidHours();
		this.objectMapper = objectMapper;
	}

	public String createToken(User user) {
		Map<String, Object> header = new LinkedHashMap<>();
		header.put("alg", "HS256");
		header.put("typ", "JWT");

		long expiresAt = Instant.now().plus(validHours, ChronoUnit.HOURS).getEpochSecond();
		Map<String, Object> payload = new LinkedHashMap<>();
		payload.put("sub", String.valueOf(user.getId()));
		payload.put("role", EnumText.toText(user.getRole()));
		payload.put("exp", expiresAt);

		String headerPart = base64Url(toJson(header));
		String payloadPart = base64Url(toJson(payload));
		String signaturePart = sign(headerPart + "." + payloadPart);
		return headerPart + "." + payloadPart + "." + signaturePart;
	}

	/**
	 * Returns the user id inside the token, or null if the token is broken, changed or expired.
	 */
	public Long readUserId(String token) {
		if (token == null) {
			return null;
		}
		String[] parts = token.split("\\.");
		if (parts.length != 3) {
			return null;
		}

		// 1. Is the signature correct? (MessageDigest.isEqual compares safely)
		String expectedSignature = sign(parts[0] + "." + parts[1]);
		boolean signatureMatches = MessageDigest.isEqual(
			expectedSignature.getBytes(StandardCharsets.UTF_8),
			parts[2].getBytes(StandardCharsets.UTF_8)
		);
		if (!signatureMatches) {
			return null;
		}

		// 2. Read the payload and check the expiry time
		try {
			byte[] payloadBytes = Base64.getUrlDecoder().decode(parts[1]);
			Map<String, Object> payload = objectMapper.readValue(payloadBytes, new TypeReference<Map<String, Object>>() { });
			long expiresAt = ((Number) payload.get("exp")).longValue();
			if (Instant.now().getEpochSecond() > expiresAt) {
				return null;
			}
			return Long.valueOf(String.valueOf(payload.get("sub")));
		} catch (Exception exception) {
			return null;
		}
	}

	private String toJson(Map<String, Object> data) {
		try {
			return objectMapper.writeValueAsString(data);
		} catch (Exception exception) {
			throw new IllegalStateException("Could not create token", exception);
		}
	}

	private String base64Url(String text) {
		return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes(StandardCharsets.UTF_8));
	}

	private String sign(String data) {
		try {
			Mac mac = Mac.getInstance(ALGORITHM);
			mac.init(new SecretKeySpec(secret, ALGORITHM));
			byte[] signature = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
			return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
		} catch (Exception exception) {
			throw new IllegalStateException("Could not sign token", exception);
		}
	}
}
