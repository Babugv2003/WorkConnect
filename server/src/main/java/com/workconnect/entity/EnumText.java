package com.workconnect.entity;

import java.util.Locale;

import com.workconnect.exception.ApiException;

/**
 *
 * EnumText
 * The React app sends and receives lowercase text like "in_progress" or "customer".
 * Java enums are UPPERCASE: IN_PROGRESS, CUSTOMER.
 * These two helpers convert between them.
 *
 * Usage:
 *   EnumText.toText(BookingStatus.IN_PROGRESS)               -> "in_progress"
 *   EnumText.fromText(BookingStatus.class, "in_progress", "status") -> BookingStatus.IN_PROGRESS
 *
 */

public final class EnumText {

	private EnumText() {
	}

	public static String toText(Enum<?> value) {
		return value == null ? null : value.name().toLowerCase(Locale.ROOT);
	}

	public static <E extends Enum<E>> E fromText(Class<E> enumClass, String text, String fieldName) {
		if (text == null || text.isBlank()) {
			throw ApiException.badRequest("Missing " + fieldName);
		}
		try {
			return Enum.valueOf(enumClass, text.trim().toUpperCase(Locale.ROOT));
		} catch (IllegalArgumentException exception) {
			throw ApiException.badRequest("Unknown " + fieldName + ": " + text);
		}
	}
}
