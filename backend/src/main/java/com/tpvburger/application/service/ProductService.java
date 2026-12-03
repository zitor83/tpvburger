package com.tpvburger.application.service;

import com.tpvburger.application.port.ProductRepository;
import com.tpvburger.domain.Product;
import com.tpvburger.domain.exception.ProductAlreadyExistsException;
import com.tpvburger.domain.exception.ProductNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

/**
 * Casos de uso de productos. Contiene las reglas de aplicación (existencia previa, generación del id)
 * y se apoya solo en el puerto {@link ProductRepository}.
 */
@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> listar() {
        return productRepository.findAll();
    }

    /**
     * Devuelve el producto o lanza {@link ProductNotFoundException} para que la API responda 404.
     */
    public Product obtener(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    /**
     * Genera un UUID nuevo (cualquier id que traiga el producto se ignora) y rechaza nombres
     * ya usados con {@link ProductAlreadyExistsException}.
     */
    public Product crear(Product product) {
        ensureNameIsFree(product.name(), null);
        return productRepository.save(withId(product, UUID.randomUUID().toString()));
    }

    /**
     * Actualiza un producto existente; comprueba antes que existe para no crear uno nuevo por error.
     * Puede conservar su propio nombre, pero no usar el de otro producto.
     */
    public Product actualizar(String id, Product product) {
        obtener(id);
        ensureNameIsFree(product.name(), id);
        return productRepository.save(withId(product, id));
    }

    /**
     * Elimina un producto; comprueba antes que existe para informar del error en vez de ignorarlo.
     */
    public void eliminar(String id) {
        obtener(id);
        productRepository.deleteById(id);
    }

    /** Lanza la excepción si otro producto (con id distinto a {@code ownId}) ya usa ese nombre. */
    private void ensureNameIsFree(String name, String ownId) {
        productRepository.findByName(name)
                .filter(existing -> !existing.id().equals(ownId))
                .ifPresent(existing -> {
                    throw new ProductAlreadyExistsException(name);
                });
    }

    private static Product withId(Product product, String id) {
        return new Product(
                id,
                product.name(),
                product.price(),
                product.category(),
                product.description(),
                product.imageUrl(),
                product.available());
    }
}
