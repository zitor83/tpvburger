package com.tpvburger.domain;

import java.math.BigDecimal;

/**
 * Producto de la carta. Es inmutable y se valida al construirlo,
 * de forma que nunca existe un producto con datos inválidos.
 *
 * @param id puede ser null si el producto aún no se ha persistido
 */
public record Product(
        String id,
        String name,
        BigDecimal price,
        String category,
        String description,
        String imageUrl,
        boolean available) {

    /**
     * Normaliza (trim) y valida los campos; lanza {@link IllegalArgumentException} si alguna regla no se cumple.
     */
    public Product {
        id = validateOptionalId(id);
        name = validateText(name, "El nombre");
        price = validatePrice(price);
        category = validateText(category, "La categoría");
        description = validateText(description, "La descripción");
        imageUrl = validateText(imageUrl, "La URL de la imagen");
    }

    private static String validateOptionalId(String id) {
        if (id == null) {
            return null;
        }
        String normalized = id.trim();
        if (normalized.isEmpty()) {
            throw new IllegalArgumentException("El id no puede estar vacío");
        }
        return normalized;
    }

    private static String validateText(String value, String field) {
        if (value == null) {
            throw new IllegalArgumentException(field + " es obligatorio");
        }
        String normalized = value.trim();
        if (normalized.isEmpty()) {
            throw new IllegalArgumentException(field + " no puede estar vacío");
        }
        return normalized;
    }

    private static BigDecimal validatePrice(BigDecimal price) {
        if (price == null) {
            throw new IllegalArgumentException("El precio es obligatorio");
        }
        if (price.signum() <= 0) {
            throw new IllegalArgumentException("El precio debe ser mayor que 0");
        }
        return price;
    }
}
