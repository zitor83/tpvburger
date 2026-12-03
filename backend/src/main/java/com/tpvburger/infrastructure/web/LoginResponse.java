package com.tpvburger.infrastructure.web;

public record LoginResponse(String token, String username, String role) {
}
