package com.tpvburger.infrastructure.web;

import com.tpvburger.application.service.AuthService;
import com.tpvburger.application.service.LoginResult;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoint público de login. Delega la comprobación de credenciales en {@link AuthService}.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Valida el cuerpo y devuelve el token con el usuario y su rol; credenciales incorrectas dan 401.
     */
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        LoginResult result = authService.login(request.username(), request.password());
        return new LoginResponse(result.token(), result.username(), result.role().name());
    }
}
