package com.hotel.backend.controller.api;

import com.hotel.backend.dto.reservation.ReservationRequest;
import com.hotel.backend.dto.reservation.ReservationResponse;
import com.hotel.backend.dto.review.ReviewRequest;
import com.hotel.backend.dto.review.ReviewResponse;
import com.hotel.backend.security.UserPrincipal;
import com.hotel.backend.service.ReservationService;
import com.hotel.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Giriş yapmış kullanıcının rezervasyon işlemleri (SecurityConfig: anyRequest().authenticated()).
 * Kullanıcı kimliği istekten DEĞİL token'dan alınır (@AuthenticationPrincipal):
 * böylece kimse başkası adına rezervasyon yapamaz.
 */
@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;
    private final ReviewService reviewService;

    /** POST /api/reservations  -> 201 */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponse create(@AuthenticationPrincipal UserPrincipal principal,
                                      @Valid @RequestBody ReservationRequest request) {
        return reservationService.create(principal.getId(), request);
    }

    /** GET /api/reservations  -> benim rezervasyonlarım */
    @GetMapping
    public List<ReservationResponse> mine(@AuthenticationPrincipal UserPrincipal principal) {
        return reservationService.findMine(principal.getId());
    }

    @GetMapping("/{id}")
    public ReservationResponse get(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        return reservationService.findById(id, principal);
    }

    /** PATCH /api/reservations/{id}/cancel  -> durumu CANCELLED yapar (kayıt silinmez, geçmiş korunur) */
    @PatchMapping("/{id}/cancel")
    public ReservationResponse cancel(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        return reservationService.cancel(id, principal);
    }

    /** POST /api/reservations/{id}/review  {"rating": 5, "comment": "..."}  -> 201 */
    @PostMapping("/{id}/review")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse review(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal,
                                 @Valid @RequestBody ReviewRequest request) {
        return reviewService.create(id, principal, request);
    }

    /** PUT /api/reservations/{id}/review  {"rating": 4, "comment": "..."}  -> kendi yorumunu düzenler */
    @PutMapping("/{id}/review")
    public ReviewResponse updateReview(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal,
                                       @Valid @RequestBody ReviewRequest request) {
        return reviewService.update(id, principal, request);
    }
}
