package com.tpvburger.infrastructure.web;

import com.tpvburger.application.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * API REST de productos. Solo traduce HTTP a llamadas a {@link ProductService};
 * la lectura es para cualquier usuario autenticado y la escritura solo para ADMIN.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    /** Lista todos los productos. */
    @GetMapping
    public List<ProductResponse> listar() {
        return productService.listar().stream().map(ProductResponse::from).toList();
    }

    /** Devuelve un producto por id; 404 si no existe. */
    @GetMapping("/{id}")
    public ProductResponse obtener(@PathVariable String id) {
        return ProductResponse.from(productService.obtener(id));
    }

    /** Crea un producto (solo ADMIN); el id lo genera el servicio. */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse crear(@Valid @RequestBody ProductRequest request) {
        return ProductResponse.from(productService.crear(request.toDomain()));
    }

    /** Actualiza un producto existente (solo ADMIN). */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ProductResponse actualizar(@PathVariable String id, @Valid @RequestBody ProductRequest request) {
        return ProductResponse.from(productService.actualizar(id, request.toDomain()));
    }

    /** Elimina un producto existente (solo ADMIN). */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable String id) {
        productService.eliminar(id);
    }
}
