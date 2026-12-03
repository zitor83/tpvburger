package com.tpvburger.domain.exception;

public class ProductNotFoundException extends RuntimeException {

    public ProductNotFoundException(String id) {
        super("No existe el producto con id " + id);
    }
}
