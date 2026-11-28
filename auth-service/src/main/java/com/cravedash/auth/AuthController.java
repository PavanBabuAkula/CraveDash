
package com.cravedash.auth;

import java.util.Map;
import javax.crypto.SecretKey;
import org.springframework.http.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    private final SecretKey key = Keys.hmacShaKeyFor(
        System.getenv("CRAVEDASH_JWT_SECRET").getBytes(StandardCharsets.UTF_8)
    );

    public AuthController(UserRepository users) {
        this.users = users;
    }

    public record AuthRequest(String username, String password) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        if (request.username() == null || request.password() == null ||
            request.username().isBlank() || request.password().length() < 6) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Username required and password must be at least 6 characters")
            );
        }

        if (users.findByUsername(request.username()).isPresent()) {
            return ResponseEntity.status(409).body(
                Map.of("message", "Username already exists")
            );
        }

        AppUser user = new AppUser();
        user.setUsername(request.username());
        user.setPassword(encoder.encode(request.password()));
        users.save(user);

        return ResponseEntity.status(201).body(
            Map.of("message", "User registered successfully")
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        AppUser user = users.findByUsername(request.username()).orElse(null);

        if (user == null || !encoder.matches(request.password(), user.getPassword())) {
            return ResponseEntity.status(401).body(
                Map.of("message", "Invalid username or password")
            );
        }

        String token = Jwts.builder()
            .subject(user.getUsername())
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + 86400000))
            .signWith(key)
            .compact();

        return ResponseEntity.ok(
            Map.of("token", token, "tokenType", "Bearer", "expiresIn", "24 hours")
        );
    }
}
