package com.tpvburger.application.port;

import com.tpvburger.domain.Role;

/**
 * Puerto para emitir tokens de acceso, de modo que la aplicación no dependa de JWT ni de Spring Security.
 */
public interface TokenProvider {

    String generate(String username, Role role);
}
