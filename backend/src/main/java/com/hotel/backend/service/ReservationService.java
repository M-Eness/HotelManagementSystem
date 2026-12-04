package com.hotel.backend.service;

import com.hotel.backend.dto.reservation.ReservationRequest;
import com.hotel.backend.dto.reservation.ReservationResponse;
import com.hotel.backend.entity.*;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ReservationRepository;
import com.hotel.backend.repository.RoomRepository;
import com.hotel.backend.repository.UserRepository;
import com.hotel.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/** Misafir tarafı rezervasyon işlemleri: oluşturma, listeleme, detay, iptal. */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final RoomTypeService roomTypeService;

    /**
     * Rezervasyon oluşturur. Akış:
     *  1. Tarih ve kapasite kurallarını kontrol et
     *  2. O tipte, o tarihlerde boş odaları bul
     *  3. Sıradaki aday odayı KİLİTLE, kilidi aldıktan sonra çakışmayı TEKRAR kontrol et
     *     (biz beklerken başka bir istek o odayı almış olabilir) -> boşsa ona yaz, doluysa sonraki adaya geç
     *
     * READ_COMMITTED: MySQL'in varsayılanı REPEATABLE_READ'de transaction, ilk okuduğu andaki veriyi görür;
     * kilidi beklerken başka bir transaction'ın commit ettiği rezervasyonu göremezdi.
     * READ_COMMITTED'da her sorgu o ana kadar commit edilmiş en güncel veriyi görür.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReservationResponse create(Long userId, ReservationRequest request) {
        long nights = StayDateValidator.validate(request.checkIn(), request.checkOut());
        RoomType roomType = roomTypeService.getEntity(request.roomTypeId());

        if (request.guestCount() > roomType.getCapacity()) {
            throw new BusinessException(roomType.getName() + " en fazla " + roomType.getCapacity() + " kişiliktir.");
        }

        List<Room> candidates = roomRepository.findAvailableRooms(roomType.getId(), request.checkIn(), request.checkOut());
        for (Room candidate : candidates) {
            Room room = roomRepository.findByIdForUpdate(candidate.getId()).orElseThrow();
            if (reservationRepository.existsOverlapping(room.getId(), request.checkIn(), request.checkOut())) {
                log.info("Oda {} kilit beklenirken doldu, sonraki adaya geçiliyor.", room.getRoomNumber());
                continue;
            }

            Reservation reservation = new Reservation();
            reservation.setUser(userRepository.getReferenceById(userId));   // DB'ye gitmeden referans (sadece id lazım)
            reservation.setRoom(room);
            reservation.setCheckInDate(request.checkIn());
            reservation.setCheckOutDate(request.checkOut());
            reservation.setGuestCount(request.guestCount());
            // Fiyat o anki gecelik fiyattan hesaplanıp SABİTLENİR; admin sonradan fiyatı değiştirse de bu tutar değişmez
            reservation.setTotalPrice(roomType.getPricePerNight().multiply(BigDecimal.valueOf(nights)));
            reservation.setStatus(ReservationStatus.CONFIRMED);

            Reservation saved = reservationRepository.save(reservation);
            log.info("Rezervasyon #{} oluşturuldu: oda {}, {} -> {}", saved.getId(), room.getRoomNumber(),
                    request.checkIn(), request.checkOut());
            return ReservationResponse.from(reservationRepository.findById(saved.getId()).orElseThrow());
        }

        throw new ConflictException("Seçilen tarihlerde " + roomType.getName() + " için boş oda kalmadı.");
    }

    /** Misafirin kendi rezervasyonları. */
    public List<ReservationResponse> findMine(Long userId) {
        return reservationRepository.findByUserIdOrderByCheckInDateDesc(userId).stream()
                .map(ReservationResponse::from)
                .toList();
    }

    /** Tek rezervasyon: misafir sadece kendisininkini, resepsiyon/admin hepsini görebilir. */
    public ReservationResponse findById(Long id, UserPrincipal principal) {
        return ReservationResponse.from(getAccessible(id, principal));
    }

    /** İptal: sahibi veya personel; sadece CONFIRMED ve giriş günü geçmemiş olanlar. */
    @Transactional
    public ReservationResponse cancel(Long id, UserPrincipal principal) {
        Reservation reservation = getAccessible(id, principal);
        if (!ReservationResponse.isCancellable(reservation)) {
            throw new BusinessException("Bu rezervasyon iptal edilemez (durum: " + reservation.getStatus() + ").");
        }
        reservation.setStatus(ReservationStatus.CANCELLED);   // dirty checking ile UPDATE edilir
        return ReservationResponse.from(reservation);
    }

    /**
     * Rezervasyonu getirir ve erişim hakkını kontrol eder.
     * Başkasının rezervasyonu istenirse 403 yerine 404 dönüyoruz: böylece
     * "#15 numaralı rezervasyon var ama senin değil" bilgisi bile sızdırılmaz.
     */
    private Reservation getAccessible(Long id, UserPrincipal principal) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rezervasyon bulunamadı: " + id));
        boolean isStaff = principal.getRole() == Role.RECEPTIONIST || principal.getRole() == Role.ADMIN;
        if (!isStaff && !reservation.getUser().getId().equals(principal.getId())) {
            throw new ResourceNotFoundException("Rezervasyon bulunamadı: " + id);
        }
        return reservation;
    }
}
