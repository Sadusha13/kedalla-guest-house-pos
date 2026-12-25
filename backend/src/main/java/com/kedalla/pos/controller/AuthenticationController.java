package com.kedalla.pos.controller;

import com.kedalla.pos.entity.User;
import com.kedalla.pos.repository.UserRepository;
import com.kedalla.pos.security.JwtService;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthenticationController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthenticationController(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            JwtService jwtService,
            PasswordEncoder passwordEncoder
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            User user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String token = jwtService.generateToken(userDetails, user.getRole());

            UserDto userDto = UserDto.builder()
                    .id(user.getId())
                    .username(user.getUsername())
                    .role(user.getRole())
                    .build();

            return ResponseEntity.ok(AuthenticationResponse.builder()
                    .token(token)
                    .user(userDto)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of(
                    "error", "Unauthorized",
                    "message", "Invalid username or password"
            ));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(401).body("Unauthenticated");
        }

        String username = auth.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .role(user.getRole())
                .build();

        return ResponseEntity.ok(userDto);
    }

    @PostMapping("/verify-admin")
    public ResponseEntity<?> verifyAdminPassword(@RequestBody VerifyAdminRequest request) {
        String rawPassword = request != null ? request.getPassword() : null;
        if (rawPassword == null || rawPassword.isBlank()) {
            return ResponseEntity.status(400).body(Map.of(
                    "verified", false,
                    "message", "Password is required"
            ));
        }

        List<User> owners = userRepository.findAll().stream()
                .filter(u -> "OWNER".equalsIgnoreCase(u.getRole()) && Boolean.TRUE.equals(u.getActive()))
                .toList();

        for (User owner : owners) {
            if (passwordEncoder.matches(rawPassword, owner.getPassword())) {
                return ResponseEntity.ok(Map.of(
                        "verified", true,
                        "username", owner.getUsername()
                ));
            }
        }

        return ResponseEntity.status(401).body(Map.of(
                "verified", false,
                "message", "Incorrect password"
        ));
    }

    @Data
    @NoArgsConstructor
    public static class VerifyAdminRequest {
        private String password;

        public VerifyAdminRequest(String password) {
            this.password = password;
        }
    }

    @Data
    @NoArgsConstructor
    public static class LoginRequest {
        private String username;
        private String password;

        public LoginRequest(String username, String password) {
            this.username = username;
            this.password = password;
        }
    }

    @Data
    @NoArgsConstructor
    @Builder
    public static class AuthenticationResponse {
        private String token;
        private UserDto user;

        public AuthenticationResponse(String token, UserDto user) {
            this.token = token;
            this.user = user;
        }
    }

    @Data
    @NoArgsConstructor
    @Builder
    public static class UserDto {
        private Long id;
        private String username;
        private String role;

        public UserDto(Long id, String username, String role) {
            this.id = id;
            this.username = username;
            this.role = role;
        }
    }
}
