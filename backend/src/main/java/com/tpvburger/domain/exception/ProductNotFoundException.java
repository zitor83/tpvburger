package com.tpvburger.domain.exception;

/**
 * Se lanza cuando se busca, actualiza o elimina un producto cuyo id no existe.
 */
public class ProductNotFoundException extends RuntimeException {

    public ProductNotFoundException(String id) {
        super("No existe el producto con id " + id);
    }
}
