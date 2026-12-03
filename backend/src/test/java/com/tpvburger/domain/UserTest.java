package com.tpvburger.domain;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UserTest {

    @Test
    void creaUsuarioValido() {
        User user = new User(null, "  maria  ", "secreta", Role.CAMARERO);

        assertThat(user.username()).isEqualTo("maria");
        assertThat(user.role()).isEqualTo(Role.CAMARERO);
    }

    @Test
    void rechazaUsuarioSinRol() {
        assertThatThrownBy(() -> new User(null, "maria", "secreta", null))
            .isInstanceOf(NullPointerException.class)
            .hasMessageContaining("rol");
    }

    @Test
    void rechazaNombreDeUsuarioVacio() {
        assertThatThrownBy(() -> new User(null, "  ", "secreta", Role.ADMIN))
            .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rechazaContrasenaVacia() {
        assertThatThrownBy(() -> new User(null, "maria", " ", Role.ADMIN))
            .isInstanceOf(IllegalArgumentException.class);
    }
}
