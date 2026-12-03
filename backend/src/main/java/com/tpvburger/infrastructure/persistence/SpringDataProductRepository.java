package com.tpvburger.infrastructure.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio Spring Data de {@link ProductEntity}; lo usa solo el adaptador de productos.
 */
public interface SpringDataProductRepository extends JpaRepository<ProductEntity, String> {
}
