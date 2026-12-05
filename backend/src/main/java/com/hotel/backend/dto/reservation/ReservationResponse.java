package com.hotel.backend.dto.reservation;

import com.hotel.backend.dto.review.ReviewSummary;
import com.hotel.backend.entity.Reservation;
import com.hotel.backend.entity.ReservationStatus;
import com.hotel.backend.entity.RoomStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Rezervasyonun dışarıya gösterilen hâli. Arayüzün ihtiyaç duyduğu her şey tek nesnede:
 * oda bilgisi, misafir bilgisi, ek hizmetler, tutarlar ve "hangi butonlar görünsün" bayrakları.
 */
public record ReservationResponse(
        Long id,
        ReservationStatus status,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        long nights,
        Integer guestCount,
        // oda
        Long roomId,
        String roomNumber,
        RoomStatus roomStatus,        // odanın şu anki fiziksel durumu (resepsiyon check-in öncesi görsün)
        Long roomTypeId,
        String roomTypeName,
        String roomTypeImageUrl,
        // misafir
        Long guestId,
        String guestName,
        String guestEmail,
        String guestPhone,
        // tutarlar (TRY)
        BigDecimal roomTotal,
        BigDecimal extrasTotal,
        BigDecimal grandTotal,
        List<ReservationExtraResponse> extras,
        // zamanlar
        LocalDateTime createdAt,
        LocalDateTime checkedInAt,
        LocalDateTime checkedOutAt,
        // arayüz bayrakları
        boolean cancellable,
        boolean reviewable,
        boolean reviewed,
        ReviewSummary review          // yorum yapıldıysa yorumun kendisi, yoksa null
) {
    public static ReservationResponse from(Reservation r) {
        List<ReservationExtraResponse> extras = r.getExtras().stream()
                .map(ReservationExtraResponse::from)
                .toList();
        BigDecimal extrasTotal = extras.stream()
                .map(ReservationExtraResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var room = r.getRoom();
        var type = room.getRoomType();
        var user = r.getUser();
        boolean reviewed = r.getReview() != null;

        return new ReservationResponse(
                r.getId(), r.getStatus(), r.getCheckInDate(), r.getCheckOutDate(),
                ChronoUnit.DAYS.between(r.getCheckInDate(), r.getCheckOutDate()), r.getGuestCount(),
                room.getId(), room.getRoomNumber(), room.getStatus(), type.getId(), type.getName(), type.getImageUrl(),
                user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                r.getTotalPrice(), extrasTotal, r.getTotalPrice().add(extrasTotal), extras,
                r.getCreatedAt(), r.getCheckedInAt(), r.getCheckedOutAt(),
                isCancellable(r),
                r.getStatus() == ReservationStatus.CHECKED_OUT && !reviewed,
                reviewed,
                ReviewSummary.from(r.getReview()));
    }

    /** İptal kuralı: sadece onaylı (henüz giriş yapılmamış) ve giriş günü geçmemiş rezervasyonlar. */
    public static boolean isCancellable(Reservation r) {
        return r.getStatus() == ReservationStatus.CONFIRMED
                && !r.getCheckInDate().isBefore(LocalDate.now());
    }
}
