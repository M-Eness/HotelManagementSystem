package com.hotel.backend.repository;

import com.hotel.backend.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    boolean existsByRoomNumber(String roomNumber);

    boolean existsByRoomNumberAndIdNot(String roomNumber, Long id);

    List<Room> findAllByOrderByRoomNumberAsc();

    List<Room> findByRoomTypeIdOrderByRoomNumberAsc(Long roomTypeId);

    long countByRoomTypeId(Long roomTypeId);

    /**
     * Verilen oda tipinde, [checkIn, checkOut) aralığında boş olan odalar.
     * İki aralık çakışır <=> mevcut.checkIn < yeni.checkOut VE mevcut.checkOut > yeni.checkIn
     * İptal edilmiş rezervasyonlar ve bakımdaki odalar hesaba katılmaz.
     */
    @Query("""
            SELECT r FROM Room r
            WHERE r.roomType.id = :roomTypeId
              AND r.status <> com.hotel.backend.entity.RoomStatus.MAINTENANCE
              AND r.id NOT IN (
                  SELECT res.room.id FROM Reservation res
                  WHERE res.status <> com.hotel.backend.entity.ReservationStatus.CANCELLED
                    AND res.checkInDate < :checkOut
                    AND res.checkOutDate > :checkIn
              )
            ORDER BY r.roomNumber
            """)
    List<Room> findAvailableRooms(@Param("roomTypeId") Long roomTypeId,
                                  @Param("checkIn") LocalDate checkIn,
                                  @Param("checkOut") LocalDate checkOut);
}
