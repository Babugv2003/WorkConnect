package com.workconnect.dto;

/**
 *
 * VerifyWorkerRequest
 * Body of PATCH /api/admin/workers/{id}/verification
 *
 */

public record VerifyWorkerRequest(
	boolean approve,
	String reason
) {
}
