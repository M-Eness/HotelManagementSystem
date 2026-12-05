package com.hotel.backend.service;

import com.hotel.backend.dto.reception.AddExtraRequest;
import com.hotel.backend.dto.reception.ReceptionDashboardResponse;
import com.hotel.backend.dto.reservation.ReservationResponse;
import com.hotel.backend.entity.*;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ReservationRepository;
import com.hotel.backend.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Resepsiyon işlemleri: günlük pano, check-in, check-out, ek hizmet ekleme/çıkarma.
 * Rezervasyonun yaşam döngüsü:  CONFIRMED --checkIn--> CHECKED_IN --checkOut--> CHECKED_OUT
 * Odanın durumu da buna bağlı değişir:  AVAILABLE --checkIn--> OCCUPIED --checkOut--> CLEANING --(temizlik)--> AVAILABLE
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReceptionService {

    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository;
    private final ExtraService extraService;

    public ReceptionDashboardResponse dashboard() {
        LocalDate today = LocalDate.now();

        // EnumMap: anahtarı enum olan Map; tüm durumları 0 ile başlatıp sayıyoruz
        Map<RoomStatus, Long> counts = new EnumMap<>(RoomStatus.class);
        for (RoomStatus s : RoomStatus.values()) {
            counts.put(s, 0L);
        }
        List<Room> rooms = roomRepository.findAll();
        rooms.forEach(r -> counts.merge(r.getStatus(), 1L, Long::sum));

        // Doluluk: bakımdakiler satılabilir oda sayılmaz
        long sellable = rooms.size() - counts.get(RoomStatus.MAINTENANCE);
        int occupancy = sellable == 0 ? 0 : (int) Math.round(counts.get(RoomStatus.OCCUPIED) * 100.0 / sellable);

        return new ReceptionDashboardResponse(
                today,
                toResponses(reservationRepository.findExpectedArrivals(today)),
                toResponses(reservationRepository.findExpectedDepartures(today)),
                toResponses(reservationRepository.findByStatusOrderByCheckOutDateAsc(ReservationStatus.CHECKED_IN)),
                counts,
                rooms.size(),
                occupancy);
    }

    /** Tüm rezervasyonlar (isteğe bağlı durum filtresiyle), en yeni giriş tarihi önce. */
    public List<ReservationResponse> findAll(ReservationStatus status) {
        List<Reservation> list = (status == null)
                ? reservationRepository.findAllByOrderByCheckInDateDesc()
                : reservationRepository.findByStatusOrderByCheckInDateDesc(status);
        return toResponses(list);
    }

    @Transactional
    public ReservationResponse checkIn(Long reservationId) {
        Reservation r = getEntity(reservationId);
        LocalDate today = LocalDate.now();

        if (r.getStatus() != ReservationStatus.CONFIRMED) {
            throw new BusinessException("Sadece onaylı rezervasyonlara giriş yapılabilir (durum: " + r.getStatus() + ").");
        }
        if (r.getCheckInDate().isAfter(today)) {
            throw new BusinessException("Giriş tarihi henüz gelmedi (" + r.getCheckInDate() + ").");
        }
        if (!r.getCheckOutDate().isAfter(today)) {
            throw new BusinessException("Konaklama süresi dolmuş; bu rezervasyona giriş yapılamaz.");
        }

        Room room = r.getRoom();
        switch (room.getStatus()) {
            case OCCUPIED -> throw new BusinessException("Oda " + room.getRoomNumber() + " hâlâ dolu görünüyor. Önceki misafirin çıkışını yapın.");
            case CLEANING -> throw new BusinessException("Oda " + room.getRoomNumber() + " temizleniyor. Temizlik bitince oda durumunu \"Müsait\" yapın.");
            case MAINTENANCE -> throw new BusinessException("Oda " + room.getRoomNumber() + " bakımda.");
            case AVAILABLE -> { /* devam */ }
        }

        r.setStatus(ReservationStatus.CHECKED_IN);
        r.setCheckedInAt(LocalDateTime.now());
        room.setStatus(RoomStatus.OCCUPIED);
        log.info("Check-in: rezervasyon #{}, oda {}", r.getId(), room.getRoomNumber());
        return ReservationResponse.from(r);
    }

    /** Çıkış: rezervasyon kapanır, oda temizliğe alınır. Dönen cevaptaki grandTotal = ödenecek toplam tutar. */
    @Transactional
    public ReservationResponse checkOut(Long reservationId) {
        Reservation r = getEntity(reservationId);
        if (r.getStatus() != ReservationStatus.CHECKED_IN) {
            throw new BusinessException("Sadece otelde konaklayan misafirin çıkışı yapılabilir (durum: " + r.getStatus() + ").");
        }
        r.setStatus(ReservationStatus.CHECKED_OUT);
        r.setCheckedOutAt(LocalDateTime.now());
        r.getRoom().setStatus(RoomStatus.CLEANING);
        log.info("Check-out: rezervasyon #{}, oda {}", r.getId(), r.getRoom().getRoomNumber());
        return ReservationResponse.from(r);
    }

    @Transactional
    public ReservationResponse addExtra(Long reservationId, AddExtraRequest request) {
        Reservation r = getEntity(reservationId);
        ensureOpen(r);
        Extra extra = extraService.getEntity(request.extraId());
        if (!extra.isActive()) {
            throw new BusinessException("'" + extra.getName() + "' hizmeti şu an sunulmuyor.");
        }
        // addExtra yardımcı metodu ilişkinin iki tarafını da ayarlar; cascade sayesinde satır otomatik INSERT edilir
        r.addExtra(new ReservationExtra(extra, request.quantity()));
        reservationRepository.flush();   // INSERT'i hemen yap ki cevapta id ve addedAt dolu olsun
        return ReservationResponse.from(r);
    }

    @Transactional
    public ReservationResponse removeExtra(Long reservationId, Long lineId) {
        Reservation r = getEntity(reservationId);
        ensureOpen(r);
        boolean removed = r.getExtras().removeIf(line -> line.getId().equals(lineId));   // orphanRemoval -> DELETE
        if (!removed) {
            throw new ResourceNotFoundException("Bu rezervasyonda " + lineId + " numaralı hizmet satırı yok.");
        }
        return ReservationResponse.from(r);
    }

    private void ensureOpen(Reservation r) {
        if (r.getStatus() != ReservationStatus.CONFIRMED && r.getStatus() != ReservationStatus.CHECKED_IN) {
            throw new BusinessException("Kapanmış rezervasyonun hizmetleri değiştirilemez (durum: " + r.getStatus() + ").");
        }
    }

    private Reservation getEntity(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rezervasyon bulunamadı: " + id));
    }

    private List<ReservationResponse> toResponses(List<Reservation> list) {
        return list.stream().map(ReservationResponse::from).toList();
    }
}
