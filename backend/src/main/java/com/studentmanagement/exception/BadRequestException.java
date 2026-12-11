package com.studentmanagement.exception;

/**
 * Thrown when a request contains invalid business data.
 */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
