package com.hotel.backend.service;

import com.hotel.backend.exception.BusinessException;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Giriş-çıkış tarihlerinin iş kurallarını tek yerde toplar.
 * Hem müsaitlik aramasında hem rezervasyon oluştururken aynı kurallar geçerli olsun diye ayrı sınıf.
 */
public final class StayDateValidator {

    public static final int MAX_NIGHTS = 30;

    private StayDateValidator() {
    }

    /** Kurallar geçerliyse gece sayısını döndürür, değilse BusinessException (400) fırlatır. */
    public static long validate(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) {
            throw new BusinessException("Giriş ve çıkış tarihleri zorunludur.");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new BusinessException("Giriş tarihi bugünden önce olamaz.");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new BusinessException("Çıkış tarihi giriş tarihinden sonra olmalıdır.");
        }
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        if (nights > MAX_NIGHTS) {
            throw new BusinessException("En fazla " + MAX_NIGHTS + " gecelik rezervasyon yapılabilir.");
        }
        return nights;
    }
}
