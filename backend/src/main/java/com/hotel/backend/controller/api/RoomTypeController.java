package com.hotel.backend.controller.api;

import com.hotel.backend.dto.review.ReviewResponse;
import com.hotel.backend.dto.room.RoomTypeResponse;
import com.hotel.backend.service.ReviewService;
import com.hotel.backend.service.RoomTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Herkese açık oda tipi uç noktaları (giriş gerekmez, SecurityConfig'te GET izinli). */
@RestController
@RequestMapping("/api/room-types")
@RequiredArgsConstructor
public class RoomTypeController {

    private final RoomTypeService roomTypeService;
    private final ReviewService reviewService;

    /** GET /api/room-types */
    @GetMapping
    public List<RoomTypeResponse> list() {
        return roomTypeService.findAll();
    }

    /** GET /api/room-types/3  ->  {id} yoldaki değişken, @PathVariable ile alınır */
    @GetMapping("/{id}")
    public RoomTypeResponse get(@PathVariable Long id) {
        return roomTypeService.findById(id);
    }

    /** GET /api/room-types/3/reviews  -> bu oda tipinde konaklamış misafirlerin yorumları */
    @GetMapping("/{id}/reviews")
    public List<ReviewResponse> reviews(@PathVariable Long id) {
        return reviewService.findByRoomType(id);
    }
}
