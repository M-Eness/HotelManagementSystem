package com.hotel.backend.dto.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Şifre değiştirme: mevcut şifre doğrulanmadan yeni şifre kabul edilmez. */
public record PasswordChangeRequest(
        @NotBlank(message = "Mevcut şifre zorunludur.")
        String currentPassword,

        @NotBlank(message = "Yeni şifre zorunludur.")
        @Size(min = 6, max = 64, message = "Yeni şifre 6-64 karakter olmalıdır.")
        String newPassword
) {
}
