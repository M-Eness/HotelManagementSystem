package com.hotel.backend.service;

import com.hotel.backend.dto.user.AdminUserCreateRequest;
import com.hotel.backend.dto.user.AdminUserResponse;
import com.hotel.backend.dto.user.AdminUserUpdateRequest;
import com.hotel.backend.entity.Role;
import com.hotel.backend.entity.User;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ReservationRepository;
import com.hotel.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Admin'in kullanıcı yönetimi: listeleme, personel hesabı açma, rol değiştirme, şifre sıfırlama, silme.
 *
 * Kendini kilitleme koruması: admin KENDİ rolünü değiştiremez ve kendini silemez.
 * Bu sayede işlemi yapan admin her zaman admin kalır; sistemde en az bir admin bulunması garanti olur.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserAdminService {

    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;
    private final PasswordEncoder passwordEncoder;

    public List<AdminUserResponse> findAll(Role role) {
        List<User> users = (role == null)
                ? userRepository.findAllByOrderByCreatedAtDesc()
                : userRepository.findByRoleOrderByCreatedAtDesc(role);
        return users.stream().map(this::toResponse).toList();
    }

    @Transactional
    public AdminUserResponse create(AdminUserCreateRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var.");
        }
        User user = new User(request.fullName().trim(), email, passwordEncoder.encode(request.password()),
                blankToNull(request.phone()), request.role());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public AdminUserResponse update(Long id, AdminUserUpdateRequest request, Long currentAdminId) {
        User user = getEntity(id);
        if (user.getId().equals(currentAdminId) && request.role() != user.getRole()) {
            throw new BusinessException("Kendi rolünüzü değiştiremezsiniz. Başka bir yönetici değiştirebilir.");
        }
        user.setFullName(request.fullName().trim());
        user.setPhone(blankToNull(request.phone()));
        // Rol değişikliği anında geçerli olur: JWT filtresi her istekte rolü veritabanından okur
        user.setRole(request.role());
        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.newPassword()));
        }
        return toResponse(user);   // dirty checking ile UPDATE
    }

    @Transactional
    public void delete(Long id, Long currentAdminId) {
        User user = getEntity(id);
        if (user.getId().equals(currentAdminId)) {
            throw new BusinessException("Kendi hesabınızı silemezsiniz.");
        }
        if (reservationRepository.existsByUserId(id)) {
            throw new ConflictException("Rezervasyon geçmişi olan kullanıcı silinemez (kayıtlar ve faturalar korunmalı).");
        }
        userRepository.delete(user);
    }

    private User getEntity(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı: " + id));
    }

    private AdminUserResponse toResponse(User user) {
        return AdminUserResponse.from(user, reservationRepository.countByUserId(user.getId()));
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
