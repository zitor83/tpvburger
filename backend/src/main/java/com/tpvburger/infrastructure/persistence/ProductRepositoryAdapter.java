package com.tpvburger.infrastructure.persistence;

import com.tpvburger.application.port.ProductRepository;
import com.tpvburger.domain.Product;
import com.tpvburger.domain.exception.ProductAlreadyExistsException;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Adaptador que implementa el puerto de productos con Spring Data JPA. Solo persiste y mapea
 * entre entidad y dominio a mano; no toma decisiones de negocio.
 */
@Repository
public class ProductRepositoryAdapter implements ProductRepository {

    /** Nombre del índice único de schema.sql sobre LOWER(name); se usa para reconocer su violación. */
    private static final String NAME_INDEX = "ux_products_name_lower";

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
    public Optional<Product> findByName(String name) {
        return jpaRepository.findByNameIgnoreCase(name).map(this::toDomain);
    }

    /**
     * Guarda el producto con flush inmediato, para que una violación del índice único salte aquí
     * y se traduzca a {@link ProductAlreadyExistsException}. Cualquier otra violación de integridad
     * (por ejemplo, un texto demasiado largo) se relanza tal cual, para no confundirla con un duplicado.
     */
    @Override
    public Product save(Product product) {
        try {
            return toDomain(jpaRepository.saveAndFlush(fromDomain(product)));
        } catch (DataIntegrityViolationException ex) {
            if (isNameIndexViolation(ex)) {
                throw new ProductAlreadyExistsException(product.name());
            }
            throw ex;
        }
    }

    @Override
    public void deleteById(String id) {
        jpaRepository.deleteById(id);
    }

    private static boolean isNameIndexViolation(DataIntegrityViolationException ex) {
        String message = NestedExceptionUtils.getMostSpecificCause(ex).getMessage();
        return message != null && message.contains(NAME_INDEX);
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
