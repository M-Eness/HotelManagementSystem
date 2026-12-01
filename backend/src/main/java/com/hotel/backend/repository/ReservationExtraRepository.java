package com.hotel.backend.repository;

import com.hotel.backend.entity.ReservationExtra;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReservationExtraRepository extends JpaRepository<ReservationExtra, Long> {

    List<ReservationExtra> findByReservationId(Long reservationId);

    boolean existsByExtraId(Long extraId);
}
