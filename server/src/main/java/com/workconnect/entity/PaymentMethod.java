package com.workconnect.entity;

/**
 *
 * PaymentMethod
 * How the customer paid. UPI and CARD go through the (test) online payment, CASH is paid to the worker by hand.
 *
 */

public enum PaymentMethod {
	UPI, CARD, CASH
}
