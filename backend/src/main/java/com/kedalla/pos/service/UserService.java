package com.kedalla.pos.service;

import com.kedalla.pos.entity.User;
import com.kedalla.pos.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User createUser(
            String username,
            String password,
            String role) {

        validateUsername(username);
        validatePassword(password);
        String normalizedRole = normalizeRole(role);

        String cleanUsername = username.trim();

        if (userRepository.existsByUsername(cleanUsername)) {
            throw new IllegalArgumentException(
                    "Username already exists"
            );
        }

        User user = new User();

        user.setUsername(cleanUsername);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(normalizedRole);
        user.setActive(true);

        return userRepository.save(user);
    }

    public User updateUser(
            Long id,
            String username,
            String role) {

        validateUsername(username);
        String normalizedRole = normalizeRole(role);

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"
                        ));

        String cleanUsername = username.trim();

        if (!user.getUsername().equalsIgnoreCase(cleanUsername)
                && userRepository.existsByUsername(cleanUsername)) {
            throw new IllegalArgumentException(
                    "Username already exists"
            );
        }

        if ("OWNER".equals(user.getRole())
                && !"OWNER".equals(normalizedRole)
                && Boolean.TRUE.equals(user.getActive())
                && userRepository.countByRoleAndActiveTrue("OWNER") <= 1) {

            throw new IllegalArgumentException(
                    "The system must have at least one active OWNER"
            );
        }

        user.setUsername(cleanUsername);
        user.setRole(normalizedRole);

        return userRepository.save(user);
    }

    public User toggleStatus(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"
                        ));

        boolean currentlyActive =
                Boolean.TRUE.equals(user.getActive());

        if (currentlyActive
                && "OWNER".equals(user.getRole())
                && userRepository.countByRoleAndActiveTrue("OWNER") <= 1) {

            throw new IllegalArgumentException(
                    "The last active OWNER cannot be deactivated"
            );
        }

        user.setActive(!currentlyActive);

        return userRepository.save(user);
    }

    public User changePassword(
            Long id,
            String newPassword) {

        validatePassword(newPassword);

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"
                        ));

        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        return userRepository.save(user);
    }

    public void deleteUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"
                        ));

        if ("OWNER".equals(user.getRole())
                && Boolean.TRUE.equals(user.getActive())
                && userRepository.countByRoleAndActiveTrue("OWNER") <= 1) {

            throw new IllegalArgumentException(
                    "The last active OWNER cannot be deleted"
            );
        }

        userRepository.delete(user);
    }

    private String normalizeRole(String role) {

        if (role == null || role.isBlank()) {
            return "STAFF";
        }

        String normalizedRole =
                role.trim().toUpperCase();

        if (!normalizedRole.equals("OWNER")
                && !normalizedRole.equals("STAFF")) {

            throw new IllegalArgumentException(
                    "Role must be OWNER or STAFF"
            );
        }

        return normalizedRole;
    }

    private void validateUsername(String username) {

        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException(
                    "Username is required"
            );
        }

        if (username.trim().length() < 3) {
            throw new IllegalArgumentException(
                    "Username must contain at least 3 characters"
            );
        }
    }

    private void validatePassword(String password) {

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException(
                    "Password is required"
            );
        }

        if (password.length() < 6) {
            throw new IllegalArgumentException(
                    "Password must contain at least 6 characters"
            );
        }
    }
}