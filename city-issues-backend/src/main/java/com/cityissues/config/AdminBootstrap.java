package com.cityissues.config;

import com.cityissues.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
public class AdminBootstrap implements ApplicationRunner {
    private final JdbcTemplate jdbc;
    private final RoleRepository roles;
    private final PasswordEncoder encoder;
    private final String email;
    private final String password;

    public AdminBootstrap(JdbcTemplate jdbc, RoleRepository roles, PasswordEncoder encoder,
                          @Value("${app.bootstrap.email}") String email,
                          @Value("${app.bootstrap.password}") String password) {
        this.jdbc = jdbc;
        this.roles = roles;
        this.encoder = encoder;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() && password.isBlank()) {
            return;
        }
        if (email.isBlank() || email.length() > 150 || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Set an admin email and a password of 12 characters to 72 UTF-8 bytes");
        }

        var role = roles.findByName("ADMIN").orElseThrow();
        jdbc.update("""
                INSERT INTO users (first_name, last_name, email, password_hash, role_id, active, created_at, updated_at)
                VALUES ('City Issues', 'Administrator', ?, ?, ?, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                ON CONFLICT (email) DO NOTHING
                """, email, encoder.encode(password), role.getId());
    }
}
