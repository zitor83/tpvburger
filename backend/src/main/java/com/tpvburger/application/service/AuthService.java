package com.tpvburger.application.service;

import com.tpvburger.application.exception.InvalidCredentialsException;
import com.tpvburger.application.port.TokenProvider;
import com.tpvburger.application.port.UserRepository;
import com.tpvburger.domain.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Caso de uso de autenticación: comprueba las credenciales y pide un token al puerto {@link TokenProvider}.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenProvider tokenProvider;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, TokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    /** Usuario inexistente y contraseña incorrecta producen la misma excepción. */
    public LoginResult login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .filter(candidate -> passwordEncoder.matches(password, candidate.password()))
                .orElseThrow(InvalidCredentialsException::new);
        return new LoginResult(tokenProvider.generate(user.username(), user.role()), user.username(), user.role());
    }
}
