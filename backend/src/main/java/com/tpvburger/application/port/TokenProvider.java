package com.tpvburger.application.port;

import com.tpvburger.domain.Role;

public interface TokenProvider {

    String generate(String username, Role role);
}
