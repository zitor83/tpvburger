package com.tpvburger.application.service;

import com.tpvburger.application.port.ProductRepository;
import com.tpvburger.domain.Product;
import com.tpvburger.domain.exception.ProductNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> listar() {
        return productRepository.findAll();
    }

    public Product obtener(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    /** Genera un UUID nuevo; cualquier id que traiga el producto se ignora. */
    public Product crear(Product product) {
        return productRepository.save(withId(product, UUID.randomUUID().toString()));
    }

    public Product actualizar(String id, Product product) {
        obtener(id);
        return productRepository.save(withId(product, id));
    }

    public void eliminar(String id) {
        obtener(id);
        productRepository.deleteById(id);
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
