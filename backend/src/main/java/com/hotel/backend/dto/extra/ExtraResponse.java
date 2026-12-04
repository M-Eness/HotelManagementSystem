package com.hotel.backend.dto.extra;

import com.hotel.backend.entity.Extra;

import java.math.BigDecimal;

public record ExtraResponse(Long id, String name, String description, BigDecimal price, boolean active) {

    public static ExtraResponse from(Extra extra) {
        return new ExtraResponse(extra.getId(), extra.getName(), extra.getDescription(),
                extra.getPrice(), extra.isActive());
    }
}
