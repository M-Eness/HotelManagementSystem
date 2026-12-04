package com.hotel.backend.repository;

import com.hotel.backend.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomTypeRepository extends JpaRepository<RoomType, Long> {

    boolean existsByName(String name);

    /** Güncellemede: "bu ad, kendisi hariç başka bir kayıtta var mı?" */
    boolean existsByNameAndIdNot(String name, Long id);

    List<RoomType> findAllByOrderByPricePerNightAsc();

    /** Belirtilen kişi sayısını karşılayabilen oda tipleri. */
    List<RoomType> findByCapacityGreaterThanEqualOrderByPricePerNightAsc(Integer guestCount);
}
