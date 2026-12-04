package com.hotel.backend.controller.api;

import com.hotel.backend.dto.extra.ExtraResponse;
import com.hotel.backend.service.ExtraService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Herkese açık: otelin sunduğu aktif ek hizmetler. */
@RestController
@RequestMapping("/api/extras")
@RequiredArgsConstructor
public class ExtraController {

    private final ExtraService extraService;

    @GetMapping
    public List<ExtraResponse> list() {
        return extraService.findActive();
    }
}
