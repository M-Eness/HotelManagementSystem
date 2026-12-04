package com.hotel.backend.controller.api;

import com.hotel.backend.dto.room.RoomTypeRequest;
import com.hotel.backend.dto.room.RoomTypeResponse;
import com.hotel.backend.service.RoomTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/**
 * Oda tipi CRUD'u (sadece ADMIN). /api/admin/** kuralı SecurityConfig'te tanımlı.
 * Listeleme için herkese açık GET /api/room-types kullanılır.
 */
@RestController
@RequestMapping("/api/admin/room-types")
@RequiredArgsConstructor
public class AdminRoomTypeController {

    private final RoomTypeService roomTypeService;

    /** Create: POST /api/admin/room-types  -> 201 */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomTypeResponse create(@Valid @RequestBody RoomTypeRequest request) {
        return roomTypeService.create(request);
    }

    /** Update: PUT /api/admin/room-types/{id}  (kaydın tamamı gönderilir) */
    @PutMapping("/{id}")
    public RoomTypeResponse update(@PathVariable Long id, @Valid @RequestBody RoomTypeRequest request) {
        return roomTypeService.update(id, request);
    }

    /** Delete: DELETE /api/admin/room-types/{id}  -> 204 No Content (gövdesiz cevap) */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        roomTypeService.delete(id);
    }
}
