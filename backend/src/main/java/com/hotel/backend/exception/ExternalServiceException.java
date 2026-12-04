package com.hotel.backend.exception;

/** Harici bir servise (Frankfurter) ulaşılamadığında ve elde yedek veri olmadığında -> HTTP 503. */
public class ExternalServiceException extends RuntimeException {
    public ExternalServiceException(String message, Throwable cause) {
        super(message, cause);
    }
}
