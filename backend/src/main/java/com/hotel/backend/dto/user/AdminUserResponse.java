package com.hotel.backend.dto.user;

import com.hotel.backend.entity.Role;
import com.hotel.backend.entity.User;

import java.time.LocalDateTime;

/** Admin listesindeki kullanıcı satırı. Şifre hash'i yine yok. */
public record AdminUserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role,
        LocalDateTime createdAt,
        long reservationCount
) {
    public static AdminUserResponse from(User user, long reservationCount) {
        return new AdminUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                user.getRole(), user.getCreatedAt(), reservationCount);
    }
}
