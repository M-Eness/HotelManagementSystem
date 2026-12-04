package com.hotel.backend.controller.api;

import com.hotel.backend.dto.extra.ExtraRequest;
import com.hotel.backend.dto.extra.ExtraResponse;
import com.hotel.backend.service.ExtraService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Ek hizmet CRUD'u (sadece ADMIN). */
@RestController
@RequestMapping("/api/admin/extras")
@RequiredArgsConstructor
public class AdminExtraController {

    private final ExtraService extraService;

    @GetMapping
    public List<ExtraResponse> list() {
        return extraService.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExtraResponse create(@Valid @RequestBody ExtraRequest request) {
        return extraService.create(request);
    }

    @PutMapping("/{id}")
    public ExtraResponse update(@PathVariable Long id, @Valid @RequestBody ExtraRequest request) {
        return extraService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        extraService.delete(id);
    }
}
