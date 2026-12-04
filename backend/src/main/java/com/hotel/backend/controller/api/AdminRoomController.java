package com.hotel.backend.controller.api;

import com.hotel.backend.dto.room.RoomRequest;
import com.hotel.backend.dto.room.RoomResponse;
import com.hotel.backend.dto.room.RoomStatusRequest;
import com.hotel.backend.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Fiziksel oda CRUD'u (sadece ADMIN). */
@RestController
@RequestMapping("/api/admin/rooms")
@RequiredArgsConstructor
public class AdminRoomController {

    private final RoomService roomService;

    /** Read: GET /api/admin/rooms  veya  /api/admin/rooms?roomTypeId=2 (filtreli) */
    @GetMapping
    public List<RoomResponse> list(@RequestParam(required = false) Long roomTypeId) {
        return roomService.findAll(roomTypeId);
    }

    @GetMapping("/{id}")
    public RoomResponse get(@PathVariable Long id) {
        return roomService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomResponse create(@Valid @RequestBody RoomRequest request) {
        return roomService.create(request);
    }

    @PutMapping("/{id}")
    public RoomResponse update(@PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return roomService.update(id, request);
    }

    /** PATCH: kaydın sadece bir kısmını (durumunu) günceller. PUT ise kaydın tamamını değiştirir. */
    @PatchMapping("/{id}/status")
    public RoomResponse updateStatus(@PathVariable Long id, @Valid @RequestBody RoomStatusRequest request) {
        return roomService.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        roomService.delete(id);
    }
}
