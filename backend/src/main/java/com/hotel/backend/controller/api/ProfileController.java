package com.hotel.backend.controller.api;

import com.hotel.backend.dto.auth.UserResponse;
import com.hotel.backend.dto.profile.PasswordChangeRequest;
import com.hotel.backend.dto.profile.ProfileUpdateRequest;
import com.hotel.backend.security.UserPrincipal;
import com.hotel.backend.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Kullanıcının kendi profili (giriş yapmış her rol). Bilgileri okumak için GET /api/auth/me kullanılır. */
@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    /** PUT /api/profile  {"fullName": "...", "phone": "..."} */
    @PutMapping
    public UserResponse update(@AuthenticationPrincipal UserPrincipal principal,
                               @Valid @RequestBody ProfileUpdateRequest request) {
        return profileService.update(principal.getId(), request);
    }

    /** PUT /api/profile/password  {"currentPassword": "...", "newPassword": "..."} -> 204 */
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal UserPrincipal principal,
                               @Valid @RequestBody PasswordChangeRequest request) {
        profileService.changePassword(principal.getId(), request);
    }
}
