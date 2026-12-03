package com.tpvburger.domain;

import java.util.Objects;

/**
 * Usuario del sistema con credenciales y rol. Se valida al construirlo para que no
 * existan usuarios sin nombre, sin contraseña o sin rol.
 *
 * @param id   puede ser null si el usuario aún no se ha persistido
 * @param role obligatorio; no hay rol por defecto
 */
public record User(Long id, String username, String password, Role role) {

    /**
     * Valida el id, el nombre, la contraseña y el rol; lanza {@link IllegalArgumentException}
     * o {@link NullPointerException} si falta o es inválido alguno.
     */
    public User {
        if (id != null && id <= 0) {
            throw new IllegalArgumentException("El id debe ser mayor que 0");
        }
        username = validateUsername(username);
        password = validatePassword(password);
        Objects.requireNonNull(role, "El rol es obligatorio");
    }

    private static String validateUsername(String username) {
        Objects.requireNonNull(username, "El nombre de usuario es obligatorio");
        String normalized = username.trim();
        if (normalized.isEmpty()) {
            throw new IllegalArgumentException("El nombre de usuario no puede estar vacío");
        }
        return normalized;
    }

    private static String validatePassword(String password) {
        Objects.requireNonNull(password, "La contraseña es obligatoria");
        if (password.isBlank()) {
            throw new IllegalArgumentException("La contraseña no puede estar vacía");
        }
        return password;
    }

    /** Evita que la contraseña aparezca en logs. */
    @Override
    public String toString() {
        return "User[id=" + id + ", username=" + username + ", role=" + role + "]";
    }
}
