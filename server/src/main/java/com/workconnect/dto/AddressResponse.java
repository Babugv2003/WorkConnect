package com.workconnect.dto;

/**
 *
 * AddressResponse
 * Where the work will be done.
 *
 */

public record AddressResponse(
	String line,
	String area,
	String city,
	String pincode
) {
}
