package com.tpvburger.infrastructure.web;

import com.tpvburger.domain.Product;

import java.math.BigDecimal;

public record ProductResponse(
        String id,
        String name,
        BigDecimal price,
        String category,
        String description,
        String imageUrl,
        boolean available) {

    /** Construye la respuesta a partir del modelo de dominio, para no exponerlo directamente. */
    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.id(),
                product.name(),
                product.price(),
                product.category(),
                product.description(),
                product.imageUrl(),
                product.available());
    }
}
