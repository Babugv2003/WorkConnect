package com.workconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 *
 * AddressRequest
 * Address part of a booking request
 *
 */

public record AddressRequest(
	@NotBlank(message = "Address is required") String line,
	String area,
	@NotBlank(message = "City is required") String city,
	@Pattern(regexp = "^[0-9]{6}$", message = "Enter a valid 6-digit pincode") String pincode
) {
}
