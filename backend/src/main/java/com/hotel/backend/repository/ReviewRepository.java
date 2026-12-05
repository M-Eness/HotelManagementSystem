package com.hotel.backend.repository;

import com.hotel.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByReservationId(Long reservationId);

    Optional<Review> findByReservationId(Long reservationId);

    /** Bir oda tipine ait yorumlar: review -> reservation -> room -> roomType üzerinden. */
    List<Review> findByReservationRoomRoomTypeIdOrderByCreatedAtDesc(Long roomTypeId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.reservation.room.roomType.id = :roomTypeId")
    Double findAverageRatingByRoomTypeId(@Param("roomTypeId") Long roomTypeId);

    List<Review> findAllByOrderByCreatedAtDesc();
}
