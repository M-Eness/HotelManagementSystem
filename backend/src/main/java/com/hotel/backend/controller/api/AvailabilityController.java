package com.hotel.backend.controller.api;

import com.hotel.backend.dto.room.AvailabilityResponse;
import com.hotel.backend.service.RoomTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/** Tarih aralığına göre müsaitlik araması (herkese açık). */
@RestController
@RequestMapping("/api/availability")
@RequiredArgsConstructor
public class AvailabilityController {

    private final RoomTypeService roomTypeService;

    /**
     * GET /api/availability?checkIn=2026-12-10&checkOut=2026-12-13&guests=2
     * @RequestParam: URL'deki ?anahtar=değer parametrelerini alır.
     * @DateTimeFormat: "2026-12-10" metnini LocalDate'e çevirir.
     */
    @GetMapping
    public List<AvailabilityResponse> search(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(defaultValue = "1") int guests) {
        return roomTypeService.searchAvailability(checkIn, checkOut, guests);
    }
}
