package com.tpvburger.infrastructure.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio Spring Data de {@link ProductEntity}; lo usa solo el adaptador de productos.
 */
public interface SpringDataProductRepository extends JpaRepository<ProductEntity, String> {

    Optional<ProductEntity> findByNameIgnoreCase(String name);
}
