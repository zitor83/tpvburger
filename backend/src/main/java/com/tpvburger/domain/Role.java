package com.tpvburger.domain;

/**
 * Roles de acceso: ADMIN puede modificar la carta y CAMARERO solo consultarla.
 * Es un enum para que no se puedan guardar roles mal escritos.
 */
public enum Role {
    ADMIN,
    CAMARERO
}
