package com.kedalla.pos.controller;

import com.kedalla.pos.entity.User;
import com.kedalla.pos.service.UserService;
import com.kedalla.pos.repository.UserRepository;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('OWNER')")
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    public UserController(
            UserRepository userRepository,
            UserService userService) {

        this.userRepository = userRepository;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDto>> getAllUsers() {

        List<UserResponseDto> users =
                userRepository.findAll()
                        .stream()
                        .map(this::toResponse)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(users);
    }

    @PostMapping
    public ResponseEntity<?> createUser(
            @RequestBody CreateUserRequest request) {

        try {

            User saved = userService.createUser(
                    request.getUsername(),
                    request.getPassword(),
                    request.getRole()
            );

            return ResponseEntity.ok(
                    toResponse(saved)
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {

        try {

            User updated = userService.updateUser(
                    id,
                    request.getUsername(),
                    request.getRole()
            );

            return ResponseEntity.ok(
                    toResponse(updated)
            );

        } catch (IllegalArgumentException e) {

            if ("User not found".equals(e.getMessage())) {
                return ResponseEntity
                        .notFound()
                        .build();
            }

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    @PutMapping("/{id}/toggle-status")
    public ResponseEntity<?> toggleUserStatus(
            @PathVariable Long id) {

        try {

            User updated =
                    userService.toggleStatus(id);

            return ResponseEntity.ok(
                    toResponse(updated)
            );

        } catch (IllegalArgumentException e) {

            if ("User not found".equals(e.getMessage())) {
                return ResponseEntity
                        .notFound()
                        .build();
            }

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(
            @PathVariable Long id,
            @RequestBody ChangePasswordRequest request) {

        try {

            User updated =
                    userService.changePassword(
                            id,
                            request.getNewPassword()
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Password changed successfully",
                            "user",
                            toResponse(updated)
                    )
            );

        } catch (IllegalArgumentException e) {

            if ("User not found".equals(e.getMessage())) {
                return ResponseEntity
                        .notFound()
                        .build();
            }

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id) {

        try {

            userService.deleteUser(id);

            return ResponseEntity.noContent()
                    .build();

        } catch (IllegalArgumentException e) {

            if ("User not found".equals(e.getMessage())) {
                return ResponseEntity
                        .notFound()
                        .build();
            }

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    private UserResponseDto toResponse(User user) {

        return new UserResponseDto(
                user.getId(),
                user.getUsername(),
                user.getRole(),
                Boolean.TRUE.equals(user.getActive()),
                user.getCreatedAt() != null
                        ? user.getCreatedAt().toString()
                        : null
        );
    }

    @Data
    @NoArgsConstructor
    public static class CreateUserRequest {

        private String username;
        private String password;
        private String role;

        public CreateUserRequest(String username, String password, String role) {
            this.username = username;
            this.password = password;
            this.role = role;
        }
    }

    @Data
    @NoArgsConstructor
    public static class UpdateUserRequest {

        private String username;
        private String role;

        public UpdateUserRequest(String username, String role) {
            this.username = username;
            this.role = role;
        }
    }

    @Data
    @NoArgsConstructor
    public static class ChangePasswordRequest {

        private String newPassword;

        public ChangePasswordRequest(String newPassword) {
            this.newPassword = newPassword;
        }
    }

    @Data
    @NoArgsConstructor
    public static class UserResponseDto {

        private Long id;
        private String username;
        private String role;
        private boolean active;
        private String createdAt;

        public UserResponseDto(Long id, String username, String role, boolean active, String createdAt) {
            this.id = id;
            this.username = username;
            this.role = role;
            this.active = active;
            this.createdAt = createdAt;
        }
    }
}