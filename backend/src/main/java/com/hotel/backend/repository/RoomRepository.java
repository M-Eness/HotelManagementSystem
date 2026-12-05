package com.hotel.backend.repository;

import com.hotel.backend.entity.Room;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    boolean existsByRoomNumber(String roomNumber);

    boolean existsByRoomNumberAndIdNot(String roomNumber, Long id);

    List<Room> findAllByOrderByRoomNumberAsc();

    /**
     * Odayı satır kilidiyle okur (SQL: SELECT ... FOR UPDATE).
     * Transaction bitene kadar aynı odayı kilitlemek isteyen diğer istekler bekler.
     * Aynı anda gelen iki rezervasyon isteğinin aynı odayı kapmasını (race condition) engeller.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.id = :id")
    Optional<Room> findByIdForUpdate(@Param("id") Long id);

    List<Room> findByRoomTypeIdOrderByRoomNumberAsc(Long roomTypeId);

    long countByRoomTypeId(Long roomTypeId);

    /**
     * Verilen oda tipinde, [checkIn, checkOut) aralığında boş olan odalar.
     * İki aralık çakışır <=> mevcut.checkIn < yeni.checkOut VE mevcut.checkOut > yeni.checkIn
     * İptal edilmiş ve çıkışı yapılmış (CHECKED_OUT: misafir oteli terk etti, erken çıkmış olabilir)
     * rezervasyonlar odayı artık meşgul etmez. Bakımdaki odalar listelenmez.
     * Sıralama: şu an fiziksel olarak boş (AVAILABLE) odalar önce gelir. Böylece çıkışı gecikmiş bir
     * misafirin hâlâ kaldığı veya temizlenmekte olan oda, başka seçenek varsa yeni misafire verilmez.
     */
    @Query("""
            SELECT r FROM Room r
            WHERE r.roomType.id = :roomTypeId
              AND r.status <> com.hotel.backend.entity.RoomStatus.MAINTENANCE
              AND r.id NOT IN (
                  SELECT res.room.id FROM Reservation res
                  WHERE res.status NOT IN (com.hotel.backend.entity.ReservationStatus.CANCELLED,
                                           com.hotel.backend.entity.ReservationStatus.CHECKED_OUT)
                    AND res.checkInDate < :checkOut
                    AND res.checkOutDate > :checkIn
              )
            ORDER BY
              CASE WHEN r.status = com.hotel.backend.entity.RoomStatus.AVAILABLE THEN 0 ELSE 1 END,
              r.roomNumber
            """)
    List<Room> findAvailableRooms(@Param("roomTypeId") Long roomTypeId,
                                  @Param("checkIn") LocalDate checkIn,
                                  @Param("checkOut") LocalDate checkOut);
}
