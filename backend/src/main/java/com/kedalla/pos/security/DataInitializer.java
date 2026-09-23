package com.kedalla.pos.security;

import com.kedalla.pos.entity.User;
import com.kedalla.pos.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        createOwner();
        createStaff();
    }

    private void createOwner() {

        if (userRepository.existsByUsername("owner")) {
            return;
        }

        User owner = new User();

        owner.setUsername("owner");

        owner.setPassword(
                passwordEncoder.encode("Owner@123")
        );

        owner.setRole("OWNER");

        owner.setActive(true);

        userRepository.save(owner);

        System.out.println(
                "OWNER user created successfully."
        );
    }

    private void createStaff() {

        if (userRepository.existsByUsername("staff")) {
            return;
        }

        User staff = new User();

        staff.setUsername("staff");

        staff.setPassword(
                passwordEncoder.encode("Staff@123")
        );

        staff.setRole("STAFF");

        staff.setActive(true);

        userRepository.save(staff);

        System.out.println(
                "STAFF user created successfully."
        );
    }
}