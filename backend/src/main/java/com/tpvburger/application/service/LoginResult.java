package com.tpvburger.application.service;

import com.tpvburger.domain.Role;

public record LoginResult(String token, String username, Role role) {
}
