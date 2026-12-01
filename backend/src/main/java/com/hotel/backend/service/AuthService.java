package com.hotel.backend.service;

import com.hotel.backend.dto.auth.AuthResponse;
import com.hotel.backend.dto.auth.LoginRequest;
import com.hotel.backend.dto.auth.RegisterRequest;
import com.hotel.backend.dto.auth.UserResponse;
import com.hotel.backend.entity.Role;
import com.hotel.backend.entity.User;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.UserRepository;
import com.hotel.backend.security.JwtService;
import com.hotel.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Kayıt, giriş ve "ben kimim" işlemlerinin iş mantığı. */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var.");
        }

        String phone = (request.phone() == null || request.phone().isBlank()) ? null : request.phone().trim();
        User user = new User(request.fullName().trim(), email,
                passwordEncoder.encode(request.password()), phone, Role.GUEST);
        userRepository.save(user);

        // Kayıt olan kullanıcıyı ayrıca login ekranına göndermeden direkt giriş yaptırıyoruz
        String token = jwtService.generateToken(UserPrincipal.from(user));
        return AuthResponse.bearer(token, jwtService.getExpirationMs(), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        // AuthenticationManager: kullanıcıyı UserDetailsService ile bulur, şifreyi BCrypt ile karşılaştırır.
        // Yanlışsa BadCredentialsException fırlatır -> GlobalExceptionHandler 401'e çevirir.
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password()));

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);
        return AuthResponse.bearer(token, jwtService.getExpirationMs(), getUser(principal.getId()));
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long userId) {
        return userRepository.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));
    }
}
