package com.hotel.backend.controller.api;

import com.hotel.backend.dto.user.AdminUserCreateRequest;
import com.hotel.backend.dto.user.AdminUserResponse;
import com.hotel.backend.dto.user.AdminUserUpdateRequest;
import com.hotel.backend.entity.Role;
import com.hotel.backend.security.UserPrincipal;
import com.hotel.backend.service.UserAdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Kullanıcı yönetimi (sadece ADMIN; /api/admin/** kuralı SecurityConfig'te). */
@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserAdminService userAdminService;

    /** GET /api/admin/users  veya  ?role=RECEPTIONIST */
    @GetMapping
    public List<AdminUserResponse> list(@RequestParam(required = false) Role role) {
        return userAdminService.findAll(role);
    }

    /** POST /api/admin/users -> personel (veya herhangi bir rolde) hesap açar */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminUserResponse create(@Valid @RequestBody AdminUserCreateRequest request) {
        return userAdminService.create(request);
    }

    /** PUT /api/admin/users/{id} -> ad, telefon, rol, (isteğe bağlı) yeni şifre */
    @PutMapping("/{id}")
    public AdminUserResponse update(@PathVariable Long id, @Valid @RequestBody AdminUserUpdateRequest request,
                                    @AuthenticationPrincipal UserPrincipal admin) {
        return userAdminService.update(id, request, admin.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal admin) {
        userAdminService.delete(id, admin.getId());
    }
}
