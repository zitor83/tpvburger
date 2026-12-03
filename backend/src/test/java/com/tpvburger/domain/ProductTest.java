package com.tpvburger.domain;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ProductTest {

    private static Product product(String name, BigDecimal price) {
        return new Product("p-1", name, price, "Hamburguesas", "Con queso", "/img/burger.png", true);
    }

    @Test
    void creaProductoValidoYNormalizaElNombre() {
        Product product = product("  Cheeseburger  ", new BigDecimal("8.50"));

        assertThat(product.name()).isEqualTo("Cheeseburger");
        assertThat(product.price()).isEqualByComparingTo("8.50");
        assertThat(product.available()).isTrue();
    }

    @Test
    void rechazaPrecioCero() {
        assertThatThrownBy(() -> product("Cheeseburger", BigDecimal.ZERO))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("mayor que 0");
    }

    @Test
    void rechazaPrecioNegativo() {
        assertThatThrownBy(() -> product("Cheeseburger", new BigDecimal("-1.00")))
            .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rechazaNombreVacio() {
        assertThatThrownBy(() -> product("   ", new BigDecimal("8.50")))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("nombre");
    }
}
