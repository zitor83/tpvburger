package com.tpvburger.infrastructure.web;

import com.tpvburger.domain.Product;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank String name,
        @NotNull @Positive @Digits(integer = 17, fraction = 2) BigDecimal price,
        @NotBlank String category,
        @NotBlank String description,
        @NotBlank String imageUrl,
        @NotNull Boolean available) {

    /** Convierte la petición en un producto de dominio sin id; el id lo asigna el servicio. */
    public Product toDomain() {
        return new Product(null, name, price, category, description, imageUrl, available);
    }
}
