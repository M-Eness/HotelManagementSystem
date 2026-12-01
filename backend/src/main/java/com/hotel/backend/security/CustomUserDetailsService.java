package com.hotel.backend.security;

import com.hotel.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Spring Security'ye "bir kullanıcıyı e-postasıyla nasıl bulursun?" sorusunun cevabını verir.
 * Hem login sırasında (şifre kontrolü için) hem de JWT filtresinde kullanılır.
 * Bu bean tanımlandığı için Spring Boot'un konsola yazdığı rastgele "generated password" da kayboldu.
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserPrincipal loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmail(email)
                .map(UserPrincipal::from)
                .orElseThrow(() -> new UsernameNotFoundException("Kullanıcı bulunamadı: " + email));
    }
}
