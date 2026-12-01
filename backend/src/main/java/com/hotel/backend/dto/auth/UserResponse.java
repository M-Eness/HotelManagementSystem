package com.hotel.backend.dto.auth;

import com.hotel.backend.entity.Role;
import com.hotel.backend.entity.User;

/** Kullanıcının dışarıya gösterilen hâli. Şifre hash'i ASLA cevapta yer almaz. */
public record UserResponse(Long id, String fullName, String email, String phone, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(), user.getRole());
    }
}
