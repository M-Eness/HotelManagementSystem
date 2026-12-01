package com.hotel.backend.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Kayıt formundan gelen veri. Bilerek "role" alanı YOK:
 * kullanıcı kendine ADMIN rolü veremesin diye herkes GUEST olarak kaydolur.
 */
public record RegisterRequest(
        @NotBlank(message = "Ad soyad zorunludur.")
        @Size(min = 3, max = 100, message = "Ad soyad 3-100 karakter olmalıdır.")
        String fullName,

        @NotBlank(message = "E-posta zorunludur.")
        @Email(message = "Geçerli bir e-posta adresi girin.")
        @Size(max = 120)
        String email,

        @NotBlank(message = "Şifre zorunludur.")
        @Size(min = 6, max = 64, message = "Şifre 6-64 karakter olmalıdır.")
        String password,

        @Pattern(regexp = "^$|^[0-9+ ]{10,20}$", message = "Geçerli bir telefon numarası girin.")
        String phone
) {
}
