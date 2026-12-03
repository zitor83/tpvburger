package com.tpvburger.infrastructure.security;

import com.tpvburger.application.port.TokenProvider;
import com.tpvburger.domain.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;

/**
 * Emite y valida tokens JWT firmados (HS256) con el usuario y el rol, y una caducidad de 2 horas.
 * La clave sale de la propiedad {@code jwt.secret}.
 */
@Service
public class JwtService implements TokenProvider {

    private static final Duration EXPIRATION = Duration.ofHours(2);
    private static final String ROLE_CLAIM = "role";

    private final SecretKey key;

    public JwtService(@Value("${jwt.secret}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Crea un token firmado con el nombre de usuario como sujeto y el rol como claim.
     */
    @Override
    public String generate(String username, Role role) {
        Date now = new Date();
        return Jwts.builder()
                .subject(username)
                .claim(ROLE_CLAIM, role.name())
                .issuedAt(now)
                .expiration(new Date(now.getTime() + EXPIRATION.toMillis()))
                .signWith(key)
                .compact();
    }

    /** Valida firma y caducidad. Lanza JwtException si el token no es válido. */
    public Claims validate(String token) throws JwtException {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }

    /**
     * Extrae el rol guardado en el token.
     */
    public static String roleOf(Claims claims) {
        return claims.get(ROLE_CLAIM, String.class);
    }
}
