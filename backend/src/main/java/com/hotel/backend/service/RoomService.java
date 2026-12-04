package com.hotel.backend.service;

import com.hotel.backend.dto.room.RoomRequest;
import com.hotel.backend.dto.room.RoomResponse;
import com.hotel.backend.entity.Room;
import com.hotel.backend.entity.RoomStatus;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ReservationRepository;
import com.hotel.backend.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Fiziksel odalar: admin CRUD ve durum güncelleme. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoomService {

    private final RoomRepository roomRepository;
    private final ReservationRepository reservationRepository;
    private final RoomTypeService roomTypeService;   // servis başka bir servisi kullanabilir

    public List<RoomResponse> findAll(Long roomTypeId) {
        List<Room> rooms = (roomTypeId == null)
                ? roomRepository.findAllByOrderByRoomNumberAsc()
                : roomRepository.findByRoomTypeIdOrderByRoomNumberAsc(roomTypeId);
        return rooms.stream().map(RoomResponse::from).toList();
    }

    public RoomResponse findById(Long id) {
        return RoomResponse.from(getEntity(id));
    }

    @Transactional
    public RoomResponse create(RoomRequest request) {
        String number = request.roomNumber().trim();
        if (roomRepository.existsByRoomNumber(number)) {
            throw new ConflictException(number + " numaralı oda zaten var.");
        }
        Room room = new Room();
        apply(room, request);
        return RoomResponse.from(roomRepository.save(room));
    }

    @Transactional
    public RoomResponse update(Long id, RoomRequest request) {
        Room room = getEntity(id);
        String number = request.roomNumber().trim();
        if (roomRepository.existsByRoomNumberAndIdNot(number, id)) {
            throw new ConflictException(number + " numaralı başka bir oda var.");
        }
        apply(room, request);
        return RoomResponse.from(room);
    }

    @Transactional
    public RoomResponse updateStatus(Long id, RoomStatus status) {
        Room room = getEntity(id);
        // OCCUPIED durumu sadece check-in / check-out ile değişir; elle değiştirilirse
        // oda durumu ile rezervasyon durumu birbirini tutmaz hâle gelir.
        if (status == RoomStatus.OCCUPIED) {
            throw new BusinessException("Oda sadece check-in ile OCCUPIED yapılabilir.");
        }
        if (room.getStatus() == RoomStatus.OCCUPIED) {
            throw new BusinessException("Oda " + room.getRoomNumber() + " dolu. Durumu değiştirmek için önce check-out yapın.");
        }
        room.setStatus(status);
        return RoomResponse.from(room);
    }

    @Transactional
    public void delete(Long id) {
        Room room = getEntity(id);
        // Geçmiş rezervasyonu olan odayı silmek, o rezervasyonları ve faturaları anlamsız bırakır
        if (reservationRepository.existsByRoomId(id)) {
            throw new ConflictException("Rezervasyon geçmişi olan oda silinemez. Kullanım dışı bırakmak için durumunu MAINTENANCE yapın.");
        }
        roomRepository.delete(room);
    }

    public Room getEntity(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Oda bulunamadı: " + id));
    }

    private void apply(Room room, RoomRequest request) {
        room.setRoomNumber(request.roomNumber().trim());
        room.setFloor(request.floor());
        room.setRoomType(roomTypeService.getEntity(request.roomTypeId()));   // yoksa 404
        if (request.status() != null) {
            room.setStatus(request.status());
        }
    }
}
