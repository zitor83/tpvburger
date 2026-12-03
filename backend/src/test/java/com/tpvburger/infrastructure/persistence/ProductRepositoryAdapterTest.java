package com.tpvburger.infrastructure.persistence;

import com.tpvburger.application.port.ProductRepository;
import com.tpvburger.domain.Product;
import com.tpvburger.domain.exception.ProductAlreadyExistsException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Prueba el adaptador contra la base de datos de docker-compose, para verificar el índice único real.
 * Es {@code @Transactional}: todo se deshace al terminar cada test.
 */
@SpringBootTest
@Transactional
class ProductRepositoryAdapterTest {

    @Autowired
    private ProductRepository productRepository;

    private static Product product(String name) {
        return new Product(UUID.randomUUID().toString(), name, new BigDecimal("5.00"),
                "Pruebas", "Descripción", "/img/x.jpg", true);
    }

    @Test
    void buscarPorNombreIgnoraMayusculas() {
        productRepository.save(product("Zzz Prueba"));

        assertThat(productRepository.findByName("ZZZ PRUEBA")).isPresent();
    }

    @Test
    void elIndiceUnicoRechazaUnNombreRepetidoAunqueCambieElCaso() {
        productRepository.save(product("Zzz Prueba"));

        assertThatThrownBy(() -> productRepository.save(product("zzz prueba")))
                .isInstanceOf(ProductAlreadyExistsException.class)
                .hasMessageContaining("zzz prueba");
    }

    @Test
    void otraViolacionDeIntegridadNoSeTraduceADuplicado() {
        // Un nombre de 300 caracteres supera VARCHAR(255): es una violación de integridad, pero no un duplicado.
        String tooLong = "x".repeat(300);

        assertThatThrownBy(() -> productRepository.save(product(tooLong)))
                .isInstanceOf(DataIntegrityViolationException.class)
                .isNotInstanceOf(ProductAlreadyExistsException.class);
    }
}
