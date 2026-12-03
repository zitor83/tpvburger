package com.tpvburger.infrastructure.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Responde 401 con el cuerpo {@code {status, message}} cuando se pide un recurso protegido sin
 * autenticar. Se escribe a mano porque este rechazo ocurre en el filtro, antes de llegar a los controladores.
 */
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private static final String BODY = "{\"status\":401,\"message\":\"Autenticación requerida\"}";

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(BODY);
    }
}
