package com.tpvburger.application.exception;

/**
 * Credenciales de login incorrectas. No distingue entre usuario inexistente y contraseña
 * errónea, para no revelar qué usuarios existen.
 */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Credenciales incorrectas");
    }
}
