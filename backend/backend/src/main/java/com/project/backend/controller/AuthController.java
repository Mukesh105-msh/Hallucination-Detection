package com.project.backend.controller;

import com.project.backend.config.JwtUtil;
import com.project.backend.model.User;
import com.project.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    @Value("${google.client.id}")
    private String googleClientId;

    public AuthController(UserRepository userRepository, JwtUtil jwtUtil, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Register a new user with username, email, and password.
     */
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> body) {
        try {
            String name = body.get("name");
            String email = body.get("email");
            String password = body.get("password");

            if (name == null || name.isBlank() || email == null || email.isBlank() || password == null
                    || password.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Name, email, and password are required"));
            }

            if (password.length() < 6) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters"));
            }

            // Check if user already exists
            if (userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists"));
            }

            // Create user with hashed password
            User user = new User(email, name, passwordEncoder.encode(password), "");
            userRepository.save(user);

            // Generate JWT
            String jwt = jwtUtil.generateToken(email, user.getRole());

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("user", Map.of(
                    "id", user.getId(),
                    "email", user.getEmail(),
                    "name", user.getName(),
                    "picture", "",
                    "role", user.getRole()));

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Registration failed: " + e.getMessage()));
        }
    }

    /**
     * Login with email and password.
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            String password = body.get("password");

            if (email == null || email.isBlank() || password == null || password.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
            }

            // Find user
            User user = userRepository.findByEmail(email).orElse(null);
            if (user == null) {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
            }

            // Check password
            if (user.getPassword() == null || !passwordEncoder.matches(password, user.getPassword())) {
                return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
            }

            // Generate JWT
            String jwt = jwtUtil.generateToken(email, user.getRole());

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("user", Map.of(
                    "id", user.getId(),
                    "email", user.getEmail(),
                    "name", user.getName(),
                    "picture", user.getPicture() != null ? user.getPicture() : "",
                    "role", user.getRole()));

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Login failed: " + e.getMessage()));
        }
    }

    /**
     * Accept Google ID token from frontend, verify it, create/find user, return
     * JWT.
     */
    @PostMapping("/google")
    public ResponseEntity<Map<String, Object>> googleLogin(@RequestBody Map<String, String> body) {
        try {
            String email;
            String name;
            String picture;

            String credential = body.get("credential");
            boolean isDemoMode = "YOUR_GOOGLE_CLIENT_ID_HERE".equals(googleClientId);

            if (isDemoMode) {
                email = body.getOrDefault("email", "demo@medguard.ai");
                name = body.getOrDefault("name", "Demo User");
                picture = body.getOrDefault("picture", "");
            } else {
                com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier verifier = new com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier.Builder(
                        new com.google.api.client.http.javanet.NetHttpTransport(),
                        com.google.api.client.json.gson.GsonFactory.getDefaultInstance())
                        .setAudience(java.util.Collections.singletonList(googleClientId))
                        .build();

                com.google.api.client.googleapis.auth.oauth2.GoogleIdToken idToken = verifier.verify(credential);

                if (idToken == null) {
                    return ResponseEntity.status(401).body(Map.of("error", "Invalid Google token"));
                }

                com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload payload = idToken.getPayload();
                email = payload.getEmail();
                name = (String) payload.get("name");
                picture = (String) payload.get("picture");
            }

            User user = userRepository.findByEmail(email).orElseGet(() -> {
                User newUser = new User(email, name, picture);
                return userRepository.save(newUser);
            });

            user.setName(name);
            user.setPicture(picture);
            userRepository.save(user);

            String jwt = jwtUtil.generateToken(email, user.getRole());

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("user", Map.of(
                    "id", user.getId(),
                    "email", user.getEmail(),
                    "name", user.getName(),
                    "picture", user.getPicture() != null ? user.getPicture() : "",
                    "role", user.getRole()));

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Authentication failed: " + e.getMessage()));
        }
    }

    /**
     * Demo login — allows testing without Google OAuth configured.
     */
    @PostMapping("/demo-login")
    public ResponseEntity<Map<String, Object>> demoLogin(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("name", "Demo User");
        String email = "demo_" + name.toLowerCase().replace(" ", "_") + "@medguard.ai";

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User(email, name, "");
            return userRepository.save(newUser);
        });

        String jwt = jwtUtil.generateToken(email, user.getRole());

        Map<String, Object> response = new HashMap<>();
        response.put("token", jwt);
        response.put("user", Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "name", user.getName(),
                "picture", "",
                "role", user.getRole()));

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getProfile(Authentication auth) {
        if (auth == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        String email = auth.getName();
        return userRepository.findByEmail(email)
                .map(user -> ResponseEntity.ok(Map.<String, Object>of(
                        "id", user.getId(),
                        "email", user.getEmail(),
                        "name", user.getName(),
                        "picture", user.getPicture() != null ? user.getPicture() : "",
                        "role", user.getRole())))
                .orElse(ResponseEntity.status(404).body(Map.of("error", "User not found")));
    }
}
