package com.tpvburger.infrastructure.persistence;

import com.tpvburger.application.port.UserRepository;
import com.tpvburger.domain.User;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Adaptador que implementa el puerto de usuarios con Spring Data JPA. Solo persiste y mapea
 * entre entidad y dominio a mano; no toma decisiones de negocio.
 */
@Repository
public class UserRepositoryAdapter implements UserRepository {

    private final SpringDataUserRepository jpaRepository;

    public UserRepositoryAdapter(SpringDataUserRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public Optional<User> findByUsername(String username) {
        return jpaRepository.findByUsername(username).map(this::toDomain);
    }

    @Override
    public User save(User user) {
        return toDomain(jpaRepository.save(fromDomain(user)));
    }

    private User toDomain(UserEntity entity) {
        return new User(entity.getId(), entity.getUsername(), entity.getPassword(), entity.getRole());
    }

    private UserEntity fromDomain(User user) {
        return new UserEntity(user.id(), user.username(), user.password(), user.role());
    }
}
