package com.hotel.backend.service;

import com.hotel.backend.dto.auth.UserResponse;
import com.hotel.backend.dto.profile.PasswordChangeRequest;
import com.hotel.backend.dto.profile.ProfileUpdateRequest;
import com.hotel.backend.entity.User;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Giriş yapmış kullanıcının kendi hesabı. Kullanıcı kimliği her zaman token'dan gelir
 * (controller'da @AuthenticationPrincipal), bu yüzden kimse başkasının profilini değiştiremez.
 */
@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserResponse update(Long userId, ProfileUpdateRequest request) {
        User user = getEntity(userId);
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());
        return UserResponse.from(user);
    }

    @Transactional
    public void changePassword(Long userId, PasswordChangeRequest request) {
        User user = getEntity(userId);
        // BCrypt hash'i geri çözülemez; girilen şifreyi aynı tuzla hash'leyip karşılaştırır
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BusinessException("Mevcut şifre hatalı.");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new BusinessException("Yeni şifre mevcut şifreyle aynı olamaz.");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
    }

    private User getEntity(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));
    }
}
