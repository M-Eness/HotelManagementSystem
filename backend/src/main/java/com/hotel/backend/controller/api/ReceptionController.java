package com.hotel.backend.controller.api;

import com.hotel.backend.dto.reception.AddExtraRequest;
import com.hotel.backend.dto.reception.ReceptionDashboardResponse;
import com.hotel.backend.dto.reservation.ReservationResponse;
import com.hotel.backend.dto.room.RoomResponse;
import com.hotel.backend.dto.room.RoomStatusRequest;
import com.hotel.backend.entity.ReservationStatus;
import com.hotel.backend.service.ReceptionService;
import com.hotel.backend.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Resepsiyon uç noktaları (RECEPTIONIST veya ADMIN; kural SecurityConfig'te /api/reception/**). */
@RestController
@RequestMapping("/api/reception")
@RequiredArgsConstructor
public class ReceptionController {

    private final ReceptionService receptionService;
    private final RoomService roomService;

    /** GET /api/reception/dashboard  -> bugünün girişleri, çıkışları, oteldekiler, oda durumu özeti */
    @GetMapping("/dashboard")
    public ReceptionDashboardResponse dashboard() {
        return receptionService.dashboard();
    }

    /** GET /api/reception/reservations?status=CHECKED_IN */
    @GetMapping("/reservations")
    public List<ReservationResponse> reservations(@RequestParam(required = false) ReservationStatus status) {
        return receptionService.findAll(status);
    }

    @PostMapping("/reservations/{id}/check-in")
    public ReservationResponse checkIn(@PathVariable Long id) {
        return receptionService.checkIn(id);
    }

    @PostMapping("/reservations/{id}/check-out")
    public ReservationResponse checkOut(@PathVariable Long id) {
        return receptionService.checkOut(id);
    }

    /** POST /api/reception/reservations/{id}/extras  {"extraId": 1, "quantity": 2} */
    @PostMapping("/reservations/{id}/extras")
    public ReservationResponse addExtra(@PathVariable Long id, @Valid @RequestBody AddExtraRequest request) {
        return receptionService.addExtra(id, request);
    }

    @DeleteMapping("/reservations/{id}/extras/{lineId}")
    public ReservationResponse removeExtra(@PathVariable Long id, @PathVariable Long lineId) {
        return receptionService.removeExtra(id, lineId);
    }

    /** Resepsiyon odaları görebilir ve durumunu (temizlik, bakım) güncelleyebilir. */
    @GetMapping("/rooms")
    public List<RoomResponse> rooms() {
        return roomService.findAll(null);
    }

    @PatchMapping("/rooms/{id}/status")
    public RoomResponse updateRoomStatus(@PathVariable Long id, @Valid @RequestBody RoomStatusRequest request) {
        return roomService.updateStatus(id, request.status());
    }
}
