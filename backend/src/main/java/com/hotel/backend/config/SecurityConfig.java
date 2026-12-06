package com.hotel.backend.config;

import com.hotel.backend.security.CustomUserDetailsService;
import com.hotel.backend.security.JsonAuthHandlers;
import com.hotel.backend.security.JwtAuthenticationFilter;
import com.hotel.backend.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Uygulamanın güvenlik ayarları. İki ayrı filtre zinciri var:
 *
 *  1) API zinciri (/api/**)  -> React kullanır. Stateless JWT: sunucu oturum tutmaz,
 *     her istek "Authorization: Bearer <token>" ile kim olduğunu kanıtlar.
 *  2) Web zinciri (geri kalan her şey) -> Thymeleaf sayfaları. Klasik session + form login.
 *
 * Bir istek geldiğinde Spring, @Order sırasına göre ilk eşleşen zinciri kullanır.
 */
@Configuration
@EnableMethodSecurity   // Servis/controller metotlarında @PreAuthorize kullanabilmek için
public class SecurityConfig {

    private static final String[] PUBLIC_GET_ENDPOINTS = {
            "/api/room-types/**",     // oda tipleri, detay, yorumlar
            "/api/availability/**",   // müsaitlik arama
            "/api/extras/**",         // ek hizmet listesi
            "/api/currency/**"        // döviz kurları (Frankfurter)
    };

    @Bean
    @Order(1)
    public SecurityFilterChain apiSecurityFilterChain(HttpSecurity http,
                                                      JwtService jwtService,
                                                      CustomUserDetailsService userDetailsService,
                                                      JsonAuthHandlers jsonAuthHandlers) throws Exception {
        http
                .securityMatcher("/api/**")
                // CSRF saldırısı tarayıcının cookie'yi otomatik göndermesine dayanır.
                // JWT'yi JavaScript elle header'a koyduğu için API'de CSRF koruması gerekmez.
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())   // aşağıdaki corsConfigurationSource bean'ini kullanır
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/api/**").permitAll()   // CORS ön kontrol istekleri
                        .requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
                        .requestMatchers(HttpMethod.GET, PUBLIC_GET_ENDPOINTS).permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/reception/**").hasAnyRole("RECEPTIONIST", "ADMIN")
                        .anyRequest().authenticated()          // geri kalan her şey: giriş yapmış olmak yeter
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(jsonAuthHandlers)   // 401 JSON
                        .accessDeniedHandler(jsonAuthHandlers))       // 403 JSON
                // Kendi JWT filtremizi, Spring'in kullanıcı adı/şifre filtresinden ÖNCE çalıştır
                .addFilterBefore(new JwtAuthenticationFilter(jwtService, userDetailsService),
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    @Order(2)
    public SecurityFilterChain webSecurityFilterChain(HttpSecurity http) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/reception/**").hasAnyRole("RECEPTIONIST", "ADMIN")
                        .anyRequest().permitAll()   // login sayfası, CSS, React build dosyaları vb.
                )
                // Kendi Thymeleaf login sayfamız (templates/login.html)
                .formLogin(form -> form
                        .loginPage("/login")                       // GET /login -> bizim sayfa
                        .loginProcessingUrl("/login")              // POST /login -> Spring Security doğrular
                        .usernameParameter("email")                // formdaki alan adı "username" değil "email"
                        .defaultSuccessUrl("/reception/board", true)
                        .failureUrl("/login?error")
                        .permitAll())
                .logout(logout -> logout
                        .logoutUrl("/logout")                      // POST /logout (CSRF token'lı form ile)
                        .logoutSuccessUrl("/login?logout")
                        .permitAll())
                // Erişim reddedilirse login sayfasına YÖNLENDİR (redirect).
                // DİKKAT: accessDeniedPage() kullanılmadı; o, isteği "forward" eder ve istek POST /login olarak
                // kalır. CSRF'siz bir giriş isteği reddedildiğinde forward edilen istekte giriş filtresi
                // tekrar çalışıp kullanıcıyı içeri alıyordu (CSRF korumasını devre dışı bırakan bir açık).
                // Redirect ile tarayıcı yeni bir GET isteği atar; kimlik bilgileri taşınmaz.
                .exceptionHandling(ex -> ex
                        // Girişsiz kullanıcıyı login'e yönlendirirken GÖRELİ adres kullan ("Location: /login").
                        // Varsayılan davranış tam adres üretir (http://sunucu-adresi/login); HTTPS sağlayan bir
                        // proxy'nin (CloudFront) arkasında bu, kullanıcıyı proxy'den çıkarıp arka sunucuya atardı.
                        .authenticationEntryPoint(relativeLoginEntryPoint())
                        .accessDeniedHandler((request, response, denied) -> {
                            // CSRF hatası (ör. form çok uzun süre açık kaldı, token geçersiz) ile yetki hatasını ayır
                            String reason = (denied instanceof CsrfException) ? "expired" : "denied";
                            response.sendRedirect(request.getContextPath() + "/login?" + reason);
                        }));
        // Bu zincirde CSRF koruması AÇIK kalır: session cookie ile çalıştığı için gereklidir.
        // Thymeleaf, th:action kullanılan formlara gizli _csrf alanını otomatik ekler.
        return http.build();
    }

    private static LoginUrlAuthenticationEntryPoint relativeLoginEntryPoint() {
        LoginUrlAuthenticationEntryPoint entryPoint = new LoginUrlAuthenticationEntryPoint("/login");
        entryPoint.setFavorRelativeUris(true);
        return entryPoint;
    }

    /**
     * Login sırasında e-posta + şifreyi doğrulayan yönetici.
     * Spring, UserDetailsService ve PasswordEncoder bean'lerimizi görüp kendisi kurar; biz sadece dışarı açıyoruz.
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    /**
     * CORS: Tarayıcı, farklı adresteki (localhost:5173 -> localhost:8080) bir sunucuya
     * JavaScript isteğini varsayılan olarak engeller. Burada React'in adresine izin veriyoruz.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") List<String> allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(allowedOrigins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }
}
