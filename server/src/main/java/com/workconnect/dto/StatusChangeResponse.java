package com.workconnect.dto;

/**
 *
 * StatusChangeResponse
 * One step in the booking timeline.
 *
 */

public record StatusChangeResponse(
	String status,
	String at,
	String note
) {
}
