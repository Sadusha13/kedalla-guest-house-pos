package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Role;
import com.kedalla.pos.entity.User;
import com.kedalla.pos.repository.UserRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('OWNER')")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDto>> getAllUsers() {
        List<UserResponseDto> users = userRepository.findAll().stream()
                .map(u -> new UserResponseDto(u.getId(), u.getUsername(), u.getRole(), u.getActive(), u.getCreatedAt().toString()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody CreateUserRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.status(409).body(Map.of("message", "Username already exists"));
        }

        Role userRole = Role.STAFF;
        if (request.getRole() != null && "OWNER".equalsIgnoreCase(request.getRole())) {
            userRole = Role.OWNER;
        }

        User user = new User();

        user.setUsername(request.getUsername().trim());

        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setRole(request.getRole   ());

user.setActive(true);
        User saved = userRepository.save(user);
        return ResponseEntity.ok(new UserResponseDto(saved.getId(), saved.getUsername(), saved.getRole(), saved.getActive(), saved.getCreatedAt().toString()));
    }

    @PutMapping("/{id}/toggle-status")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setActive(!user.getActive());
            User updated = userRepository.save(user);
            return ResponseEntity.ok(new UserResponseDto(updated.getId(), updated.getUsername(), updated.getRole(), updated.getActive(), updated.getCreatedAt().toString()));
        }).orElse(ResponseEntity.notFound().build());
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateUserRequest {
        private String username;
        private String password;
        private String role;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserResponseDto {
        private Long id;
        private String username;
        private String role;
        private boolean active;
        private String createdAt;
    }
}
