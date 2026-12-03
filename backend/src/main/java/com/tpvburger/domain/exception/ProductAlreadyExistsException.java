package com.tpvburger.domain.exception;

/**
 * Se lanza al crear o actualizar un producto con un nombre que ya usa otro producto
 * (sin distinguir mayúsculas), para que la carta no tenga entradas duplicadas.
 */
public class ProductAlreadyExistsException extends RuntimeException {

    public ProductAlreadyExistsException(String name) {
        super("Ya existe un producto con el nombre " + name);
    }
}
