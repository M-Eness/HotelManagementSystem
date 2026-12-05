package com.hotel.backend.dto.user;

import com.hotel.backend.entity.Role;
import jakarta.validation.constraints.*;

/**
 * Admin'in yeni kullanıcı (ör. resepsiyon personeli) oluşturması.
 * Kayıt formundan (RegisterRequest) farkı: burada rol seçilebilir. Bu uç nokta sadece ADMIN'e açık
 * olduğu için "mass assignment" riski yoktur; misafirlerin kendi kaydında rol alanı hâlâ yok.
 */
public record AdminUserCreateRequest(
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
        String phone,

        @NotNull(message = "Rol seçilmelidir.")
        Role role
) {
}
