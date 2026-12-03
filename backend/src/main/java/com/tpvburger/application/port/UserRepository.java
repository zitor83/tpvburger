package com.tpvburger.application.port;

import com.tpvburger.domain.User;

import java.util.Optional;

/**
 * Puerto de persistencia de usuarios. La capa de aplicación depende de esta interfaz y no de JPA.
 */
public interface UserRepository {

    Optional<User> findByUsername(String username);

    User save(User user);
}
