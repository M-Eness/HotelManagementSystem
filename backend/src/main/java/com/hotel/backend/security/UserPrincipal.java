package com.hotel.backend.security;

import com.hotel.backend.entity.Role;
import com.hotel.backend.entity.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Spring Security'nin tanıdığı "giriş yapmış kullanıcı" nesnesi.
 * Security bizim User entity'mizi tanımaz; UserDetails arayüzünü bekler. Bu sınıf aradaki adaptördür.
 * Entity'yi doğrudan değil, sadece gereken alanları tutuyoruz (LAZY ilişkilere takılmamak için).
 * Controller'larda @AuthenticationPrincipal UserPrincipal ile mevcut kullanıcıya erişeceğiz.
 */
@Getter
public class UserPrincipal implements UserDetails {

    private final Long id;
    private final String fullName;
    private final String email;
    private final String password;
    private final Role role;

    private UserPrincipal(Long id, String fullName, String email, String password, Role role) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    public static UserPrincipal from(User user) {
        return new UserPrincipal(user.getId(), user.getFullName(), user.getEmail(),
                user.getPassword(), user.getRole());
    }

    /** Rol -> yetki. hasRole("ADMIN") kontrolü "ROLE_ADMIN" yetkisini arar, bu yüzden önek ekliyoruz. */
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    /** Security "username" der ama bizim sistemde kullanıcı adı e-postadır. */
    @Override
    public String getUsername() {
        return email;
    }
}
