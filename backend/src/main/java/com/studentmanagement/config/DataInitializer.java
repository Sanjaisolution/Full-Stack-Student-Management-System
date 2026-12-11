package com.studentmanagement.config;

import com.studentmanagement.entity.User;
import com.studentmanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds a default admin user on first run so the application is usable out of the box.
 * The default credentials are for local/demo use only.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedDefaultAdmin();
    }

    private void seedDefaultAdmin() {
        final String defaultEmail = "admin@sms.com";
        if (userRepository.existsByEmail(defaultEmail)) {
            log.info("Default admin user already exists. Skipping seed.");
            return;
        }

        User admin = User.builder()
                .name("System Administrator")
                .email(defaultEmail)
                .password(passwordEncoder.encode("admin123"))
                .role("ADMIN")
                .build();

        userRepository.save(admin);
        log.info("Default admin user created (email: {}). Change the password after first login in production.", defaultEmail);
    }
}
