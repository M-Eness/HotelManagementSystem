package com.hotel.backend.service;

import com.hotel.backend.dto.room.AvailabilityResponse;
import com.hotel.backend.dto.room.RoomTypeRequest;
import com.hotel.backend.dto.room.RoomTypeResponse;
import com.hotel.backend.entity.RoomType;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ReviewRepository;
import com.hotel.backend.repository.RoomRepository;
import com.hotel.backend.repository.RoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Oda tipleri: listeleme, detay, admin CRUD ve tarih bazlı müsaitlik araması. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)   // sınıftaki tüm metotlar varsayılan olarak salt-okunur transaction
public class RoomTypeService {

    private final RoomTypeRepository roomTypeRepository;
    private final RoomRepository roomRepository;
    private final ReviewRepository reviewRepository;

    // ---------- Okuma (herkese açık) ----------

    public List<RoomTypeResponse> findAll() {
        return roomTypeRepository.findAllByOrderByPricePerNightAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    public RoomTypeResponse findById(Long id) {
        return toResponse(getEntity(id));
    }

    /**
     * Müsaitlik araması: kişi sayısına uyan her oda tipi için, verilen tarihlerde kaç oda boş?
     * Boş oda sayısı 0 olan tipler de döner; arayüz bunları "Müsait değil" diye gösterebilir.
     */
    public List<AvailabilityResponse> searchAvailability(LocalDate checkIn, LocalDate checkOut, int guests) {
        long nights = StayDateValidator.validate(checkIn, checkOut);
        if (guests < 1 || guests > 10) {
            throw new BusinessException("Kişi sayısı 1 ile 10 arasında olmalıdır.");
        }

        return roomTypeRepository.findByCapacityGreaterThanEqualOrderByPricePerNightAsc(guests).stream()
                .map(rt -> {
                    int available = roomRepository.findAvailableRooms(rt.getId(), checkIn, checkOut).size();
                    BigDecimal total = rt.getPricePerNight().multiply(BigDecimal.valueOf(nights));
                    return new AvailabilityResponse(toResponse(rt), available, checkIn, checkOut, nights, total);
                })
                .toList();
    }

    // ---------- Yazma (sadece ADMIN) ----------

    @Transactional   // sınıf seviyesindeki readOnly'yi ezer: bu metot yazma yapar
    public RoomTypeResponse create(RoomTypeRequest request) {
        String name = request.name().trim();
        if (roomTypeRepository.existsByName(name)) {
            throw new ConflictException("'" + name + "' adında bir oda tipi zaten var.");
        }
        RoomType rt = new RoomType();
        apply(rt, request);
        return toResponse(roomTypeRepository.save(rt));
    }

    @Transactional
    public RoomTypeResponse update(Long id, RoomTypeRequest request) {
        RoomType rt = getEntity(id);
        String name = request.name().trim();
        if (roomTypeRepository.existsByNameAndIdNot(name, id)) {
            throw new ConflictException("'" + name + "' adında başka bir oda tipi var.");
        }
        apply(rt, request);
        // save() çağırmaya gerek yok: transaction içinde yüklenen entity'deki değişiklikleri
        // Hibernate commit anında otomatik UPDATE eder (dirty checking).
        return toResponse(rt);
    }

    @Transactional
    public void delete(Long id) {
        RoomType rt = getEntity(id);
        if (roomRepository.countByRoomTypeId(id) > 0) {
            throw new ConflictException("Bu oda tipine bağlı odalar var. Önce odaları silin veya başka tipe taşıyın.");
        }
        roomTypeRepository.delete(rt);
    }

    // ---------- Yardımcılar ----------

    /** Diğer servisler de kullanabilsin diye public: bulamazsa 404. */
    public RoomType getEntity(Long id) {
        return roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Oda tipi bulunamadı: " + id));
    }

    private void apply(RoomType rt, RoomTypeRequest request) {
        rt.setName(request.name().trim());
        rt.setDescription(blankToNull(request.description()));
        rt.setLongDescription(blankToNull(request.longDescription()));
        rt.setPricePerNight(request.pricePerNight());
        rt.setCapacity(request.capacity());
        rt.setSizeSqm(request.sizeSqm());
        rt.setBedType(blankToNull(request.bedType()));
        rt.setViewType(blankToNull(request.viewType()));
        rt.setImageUrl(blankToNull(request.imageUrl()));
        // Koleksiyonu yeni liste ile DEĞİŞTİRMİYORUZ, mevcut listeyi temizleyip dolduruyoruz:
        // Hibernate bu listeyi izliyor; referans değişirse koleksiyon takibi bozulur.
        replaceAll(rt.getImages(), request.images());
        replaceAll(rt.getAmenities(), request.amenities());
    }

    private static void replaceAll(List<String> target, List<String> source) {
        target.clear();
        if (source != null) {
            source.stream()
                    .filter(v -> v != null && !v.isBlank())
                    .map(String::trim)
                    .distinct()
                    .forEach(target::add);
        }
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    private RoomTypeResponse toResponse(RoomType rt) {
        return RoomTypeResponse.from(rt,
                roomRepository.countByRoomTypeId(rt.getId()),
                reviewRepository.findAverageRatingByRoomTypeId(rt.getId()));
    }
}
