package com.tpvburger.application.port;

import com.tpvburger.domain.Product;

import java.util.List;
import java.util.Optional;

/**
 * Puerto de persistencia de productos. La capa de aplicación depende de esta interfaz y no de JPA.
 */
public interface ProductRepository {

    List<Product> findAll();

    Optional<Product> findById(String id);

    /** Busca un producto por nombre sin distinguir mayúsculas; el nombre debe llegar ya recortado. */
    Optional<Product> findByName(String name);

    Product save(Product product);

    void deleteById(String id);
}
