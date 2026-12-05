package com.hotel.backend.repository;

import com.hotel.backend.entity.Reservation;
import com.hotel.backend.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    /** Misafirin kendi rezervasyonları (en yeni önce). */
    List<Reservation> findByUserIdOrderByCheckInDateDesc(Long userId);

    /** Resepsiyon: bugün giriş yapacaklar / çıkış yapacaklar. */
    List<Reservation> findByCheckInDateAndStatus(LocalDate date, ReservationStatus status);

    List<Reservation> findByCheckOutDateAndStatus(LocalDate date, ReservationStatus status);

    List<Reservation> findByStatusOrderByCheckOutDateAsc(ReservationStatus status);

    List<Reservation> findAllByOrderByCheckInDateDesc();

    List<Reservation> findByStatusOrderByCheckInDateDesc(ReservationStatus status);

    /** Resepsiyon "gelecekler" listesi: onaylı, giriş günü gelmiş (veya geçmiş) ama konaklaması henüz bitmemiş. */
    @Query("""
            SELECT r FROM Reservation r
            WHERE r.status = com.hotel.backend.entity.ReservationStatus.CONFIRMED
              AND r.checkInDate <= :date
              AND r.checkOutDate > :date
            ORDER BY r.checkInDate, r.id
            """)
    List<Reservation> findExpectedArrivals(@Param("date") LocalDate date);

    /** Resepsiyon "çıkacaklar" listesi: otelde olup çıkış günü gelmiş (veya geçmiş) olanlar. */
    @Query("""
            SELECT r FROM Reservation r
            WHERE r.status = com.hotel.backend.entity.ReservationStatus.CHECKED_IN
              AND r.checkOutDate <= :date
            ORDER BY r.checkOutDate, r.id
            """)
    List<Reservation> findExpectedDepartures(@Param("date") LocalDate date);

    /** Rezervasyon oluştururken son anda çakışma kontrolü (aynı odaya aynı anda iki istek gelirse). */
    @Query("""
            SELECT COUNT(res) > 0 FROM Reservation res
            WHERE res.room.id = :roomId
              AND res.status NOT IN (com.hotel.backend.entity.ReservationStatus.CANCELLED,
                                     com.hotel.backend.entity.ReservationStatus.CHECKED_OUT)
              AND res.checkInDate < :checkOut
              AND res.checkOutDate > :checkIn
            """)
    boolean existsOverlapping(@Param("roomId") Long roomId,
                              @Param("checkIn") LocalDate checkIn,
                              @Param("checkOut") LocalDate checkOut);

    boolean existsByRoomId(Long roomId);

    long countByUserId(Long userId);

    boolean existsByUserId(Long userId);
}
