package com.hotel.backend.exception;

/** Kayıt zaten var / çakışıyor (ör. aynı e-posta, dolu oda) -> HTTP 409. */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
