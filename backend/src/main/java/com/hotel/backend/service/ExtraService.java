package com.hotel.backend.service;

import com.hotel.backend.dto.extra.ExtraRequest;
import com.hotel.backend.dto.extra.ExtraResponse;
import com.hotel.backend.entity.Extra;
import com.hotel.backend.exception.ConflictException;
import com.hotel.backend.exception.ResourceNotFoundException;
import com.hotel.backend.repository.ExtraRepository;
import com.hotel.backend.repository.ReservationExtraRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Ek hizmetler (kahvaltı, transfer, spa ...): listeleme ve admin CRUD. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ExtraService {

    private final ExtraRepository extraRepository;
    private final ReservationExtraRepository reservationExtraRepository;

    /** Herkese açık liste: sadece aktif hizmetler. */
    public List<ExtraResponse> findActive() {
        return extraRepository.findByActiveTrueOrderByNameAsc().stream().map(ExtraResponse::from).toList();
    }

    /** Admin listesi: pasifler dahil hepsi. */
    public List<ExtraResponse> findAll() {
        return extraRepository.findAllByOrderByNameAsc().stream().map(ExtraResponse::from).toList();
    }

    @Transactional
    public ExtraResponse create(ExtraRequest request) {
        String name = request.name().trim();
        if (extraRepository.existsByName(name)) {
            throw new ConflictException("'" + name + "' adında bir hizmet zaten var.");
        }
        Extra extra = new Extra();
        apply(extra, request);
        return ExtraResponse.from(extraRepository.save(extra));
    }

    @Transactional
    public ExtraResponse update(Long id, ExtraRequest request) {
        Extra extra = getEntity(id);
        String name = request.name().trim();
        if (extraRepository.existsByNameAndIdNot(name, id)) {
            throw new ConflictException("'" + name + "' adında başka bir hizmet var.");
        }
        apply(extra, request);
        return ExtraResponse.from(extra);
    }

    @Transactional
    public void delete(Long id) {
        Extra extra = getEntity(id);
        // Bir rezervasyonda kullanılmış hizmet silinirse o faturadaki satır anlamsız kalır
        if (reservationExtraRepository.existsByExtraId(id)) {
            throw new ConflictException("Bu hizmet rezervasyonlarda kullanılmış, silinemez. Yeni rezervasyonlara kapatmak için pasif yapın.");
        }
        extraRepository.delete(extra);
    }

    public Extra getEntity(Long id) {
        return extraRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ek hizmet bulunamadı: " + id));
    }

    private void apply(Extra extra, ExtraRequest request) {
        extra.setName(request.name().trim());
        extra.setDescription(request.description());
        extra.setPrice(request.price());
        if (request.active() != null) {
            extra.setActive(request.active());
        }
    }
}
