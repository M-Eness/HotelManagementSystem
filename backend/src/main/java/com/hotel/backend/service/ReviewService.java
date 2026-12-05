package com.hotel.backend.service;

import com.hotel.backend.dto.review.ReviewRequest;
import com.hotel.backend.dto.review.ReviewResponse;
import com.hotel.backend.entity.Reservation;
import com.hotel.backend.entity.ReservationStatus;
import com.hotel.backend.entity.Review;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ReservationRepository;
import com.hotel.backend.repository.ReviewRepository;
import com.hotel.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/** Misafir yorumları: yazma (konaklama sonrası), oda tipine göre listeleme, admin moderasyonu. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReservationRepository reservationRepository;
    private final RoomTypeService roomTypeService;

    /**
     * Yorum kuralları:
     *  - Sadece rezervasyonun sahibi yazabilir
     *  - Sadece CHECKED_OUT (konaklaması bitmiş) rezervasyonlara
     *  - Her rezervasyona en fazla bir yorum (DB'de reservation_id UNIQUE)
     */
    @Transactional
    public ReviewResponse create(Long reservationId, UserPrincipal principal, ReviewRequest request) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .filter(r -> r.getUser().getId().equals(principal.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Rezervasyon bulunamadı: " + reservationId));

        if (reservation.getStatus() != ReservationStatus.CHECKED_OUT) {
            throw new BusinessException("Yorum sadece konaklama tamamlandıktan (check-out) sonra yazılabilir.");
        }
        if (reviewRepository.existsByReservationId(reservationId)) {
            throw new ConflictException("Bu konaklama için zaten yorum yazdınız.");
        }

        String comment = request.comment() == null || request.comment().isBlank() ? null : request.comment().trim();
        Review review = reviewRepository.save(new Review(reservation, request.rating(), comment));
        reviewRepository.flush();   // createdAt'in dolması için INSERT'i hemen çalıştır
        return ReviewResponse.from(review);
    }

    /**
     * Misafirin kendi yorumunu düzenlemesi. Kurallar:
     *  - Sadece rezervasyonun (dolayısıyla yorumun) sahibi düzenleyebilir; başkasınınki için 404 (varlığı sızdırılmaz)
     *  - Düzenleme zamanı kaydedilir; herkese açık listede "düzenlendi" olarak görünür (şeffaflık)
     */
    @Transactional
    public ReviewResponse update(Long reservationId, UserPrincipal principal, ReviewRequest request) {
        Review review = reviewRepository.findByReservationId(reservationId)
                .filter(r -> r.getReservation().getUser().getId().equals(principal.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Bu konaklamaya ait yorumunuz bulunamadı."));

        String comment = request.comment() == null || request.comment().isBlank() ? null : request.comment().trim();
        review.setRating(request.rating());
        review.setComment(comment);
        review.setEditedAt(LocalDateTime.now());
        return ReviewResponse.from(review);   // dirty checking ile UPDATE
    }

    /** Herkese açık: bir oda tipinin yorumları (en yeni önce). */
    public List<ReviewResponse> findByRoomType(Long roomTypeId) {
        roomTypeService.getEntity(roomTypeId);   // oda tipi yoksa 404
        return reviewRepository.findByReservationRoomRoomTypeIdOrderByCreatedAtDesc(roomTypeId).stream()
                .map(ReviewResponse::from)
                .toList();
    }

    /** Admin: tüm yorumlar. */
    public List<ReviewResponse> findAll() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream().map(ReviewResponse::from).toList();
    }

    /** Admin: uygunsuz yorumu siler. */
    @Transactional
    public void delete(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Yorum bulunamadı: " + id));
        review.getReservation().setReview(null);   // ilişkinin karşı tarafındaki referansı da temizle
        reviewRepository.delete(review);
    }
}
