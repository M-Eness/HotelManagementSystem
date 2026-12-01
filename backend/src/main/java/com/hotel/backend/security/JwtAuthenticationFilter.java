package com.hotel.backend.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Her /api/** isteğinde bir kez çalışan filtre:
 *   1. "Authorization: Bearer <token>" başlığını okur
 *   2. Token geçerliyse kullanıcıyı DB'den yükler
 *   3. SecurityContext'e "bu istek şu kullanıcıya ait" bilgisini koyar
 * Token yoksa veya geçersizse hiçbir şey yapmaz; korunan bir adrese gidiliyorsa
 * Security zinciri sonradan 401 döndürür.
 *
 * NOT: Bilerek @Component DEĞİL. @Component olsaydı Spring Boot bu filtreyi tüm isteklere
 * (Thymeleaf sayfaları dahil) otomatik eklerdi. SecurityConfig içinde sadece API zincirine ekliyoruz.
 */
@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith(BEARER_PREFIX)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            String token = header.substring(BEARER_PREFIX.length());
            try {
                String email = jwtService.validateAndGetEmail(token);
                // Rolü token'dan değil DB'den alıyoruz: rolü değişen / silinen kullanıcı eski token'la yetki kazanamaz
                UserPrincipal user = userDetailsService.loadUserByUsername(email);

                var authentication = new UsernamePasswordAuthenticationToken(
                        user, null, user.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (JwtException | UsernameNotFoundException | IllegalArgumentException ex) {
                log.debug("Geçersiz JWT: {}", ex.getMessage());
            }
        }

        filterChain.doFilter(request, response);   // zincirdeki bir sonraki filtreye devam
    }
}
