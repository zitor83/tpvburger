package com.tpvburger.infrastructure.persistence;

import com.tpvburger.application.port.ProductRepository;
import com.tpvburger.domain.Product;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Adaptador que implementa el puerto de productos con Spring Data JPA. Solo persiste y mapea
 * entre entidad y dominio a mano; no toma decisiones de negocio.
 */
@Repository
public class ProductRepositoryAdapter implements ProductRepository {

    private final SpringDataProductRepository jpaRepository;

    public ProductRepositoryAdapter(SpringDataProductRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public List<Product> findAll() {
        return jpaRepository.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public Optional<Product> findById(String id) {
        return jpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public Product save(Product product) {
        return toDomain(jpaRepository.save(fromDomain(product)));
    }

    @Override
    public void deleteById(String id) {
        jpaRepository.deleteById(id);
    }

    private Product toDomain(ProductEntity entity) {
        return new Product(
                entity.getId(),
                entity.getName(),
                entity.getPrice(),
                entity.getCategory(),
                entity.getDescription(),
                entity.getImageUrl(),
                entity.isAvailable());
    }

    private ProductEntity fromDomain(Product product) {
        return new ProductEntity(
                product.id(),
                product.name(),
                product.price(),
                product.category(),
                product.description(),
                product.imageUrl(),
                product.available());
    }
}
