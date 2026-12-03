package com.tpvburger.application.service;

import com.tpvburger.application.port.ProductRepository;
import com.tpvburger.domain.Product;
import com.tpvburger.domain.exception.ProductAlreadyExistsException;
import com.tpvburger.domain.exception.ProductNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    private static Product product(String id) {
        return new Product(id, "Cheeseburger", new BigDecimal("8.50"),
                "Hamburguesas", "Con queso", "/img/burger.png", true);
    }

    @Test
    void crearAsignaUnUuid() {
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product created = productService.crear(product(null));

        ArgumentCaptor<Product> captor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(captor.capture());
        assertThat(captor.getValue().id()).isNotBlank();
        assertThat(UUID.fromString(captor.getValue().id())).isNotNull();
        assertThat(created.id()).isEqualTo(captor.getValue().id());
    }

    @Test
    void crearConNombreRepetidoLanzaExcepcion() {
        when(productRepository.findByName("Cheeseburger")).thenReturn(Optional.of(product("otro")));

        assertThatThrownBy(() -> productService.crear(product(null)))
                .isInstanceOf(ProductAlreadyExistsException.class)
                .hasMessageContaining("Cheeseburger");
        verify(productRepository, never()).save(any());
    }

    @Test
    void actualizarConElNombreDeOtroProductoLanzaExcepcion() {
        when(productRepository.findById("abc")).thenReturn(Optional.of(product("abc")));
        when(productRepository.findByName("Cheeseburger")).thenReturn(Optional.of(product("otro")));

        assertThatThrownBy(() -> productService.actualizar("abc", product(null)))
                .isInstanceOf(ProductAlreadyExistsException.class);
        verify(productRepository, never()).save(any());
    }

    @Test
    void actualizarConSuPropioNombreFunciona() {
        when(productRepository.findById("abc")).thenReturn(Optional.of(product("abc")));
        when(productRepository.findByName("Cheeseburger")).thenReturn(Optional.of(product("abc")));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product updated = productService.actualizar("abc", product(null));

        assertThat(updated.id()).isEqualTo("abc");
    }

    @Test
    void obtenerLanzaExcepcionSiNoExiste() {
        when(productRepository.findById("x")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.obtener("x"))
                .isInstanceOf(ProductNotFoundException.class);
    }

    @Test
    void eliminarLanzaExcepcionSiNoExiste() {
        when(productRepository.findById("x")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.eliminar("x"))
                .isInstanceOf(ProductNotFoundException.class);
        verify(productRepository, never()).deleteById(any());
    }

    @Test
    void actualizarGuardaConElIdIndicado() {
        when(productRepository.findById("abc")).thenReturn(Optional.of(product("abc")));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product updated = productService.actualizar("abc", product(null));

        assertThat(updated.id()).isEqualTo("abc");
    }
}
