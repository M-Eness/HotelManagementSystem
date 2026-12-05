package com.hotel.backend.dto.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Kullanıcının kendi bilgilerini güncellemesi. E-posta ve rol bilerek yok (değiştirilemez). */
public record ProfileUpdateRequest(
        @NotBlank(message = "Ad soyad zorunludur.")
        @Size(min = 3, max = 100, message = "Ad soyad 3-100 karakter olmalıdır.")
        String fullName,

        @Pattern(regexp = "^$|^[0-9+ ]{10,20}$", message = "Geçerli bir telefon numarası girin.")
        String phone
) {
}
