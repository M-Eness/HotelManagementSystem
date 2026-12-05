package com.hotel.backend.dto.user;

import com.hotel.backend.entity.Role;
import jakarta.validation.constraints.*;

/**
 * Admin'in kullanıcıyı güncellemesi. E-posta değiştirilemez (giriş kimliğidir, JWT'nin "sub" alanında durur).
 * newPassword doluysa şifre sıfırlanır (personel şifresini unuttuğunda); boşsa şifreye dokunulmaz.
 */
public record AdminUserUpdateRequest(
        @NotBlank(message = "Ad soyad zorunludur.")
        @Size(min = 3, max = 100, message = "Ad soyad 3-100 karakter olmalıdır.")
        String fullName,

        @Pattern(regexp = "^$|^[0-9+ ]{10,20}$", message = "Geçerli bir telefon numarası girin.")
        String phone,

        @NotNull(message = "Rol seçilmelidir.")
        Role role,

        @Pattern(regexp = "^$|^.{6,64}$", message = "Yeni şifre 6-64 karakter olmalıdır.")
        String newPassword
) {
}
