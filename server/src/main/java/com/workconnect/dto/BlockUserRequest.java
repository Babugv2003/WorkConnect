package com.workconnect.dto;

/**
 *
 * BlockUserRequest
 * Body of PATCH /api/admin/users/{id}/block
 *
 */

public record BlockUserRequest(
	boolean blocked
) {
}
