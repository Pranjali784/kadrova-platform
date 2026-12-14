package com.kadrova.api.config;

import com.kadrova.api.entity.Role;
import com.kadrova.api.entity.User;
import com.kadrova.api.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder encoder) {
        return args -> {
            seedIfMissing(userRepository, encoder, "Pranjali HR", "hr@kadrova.ai", Role.HR_MANAGER, "BENGALURU");
            seedIfMissing(userRepository, encoder, "Aarav Dev", "aarav@kadrova.ai", Role.EMPLOYEE, "BENGALURU");
            seedIfMissing(userRepository, encoder, "Meera Remote", "meera@kadrova.ai", Role.EMPLOYEE, "REMOTE");
            seedIfMissing(userRepository, encoder, "Guest Candidate", "guest@kadrova.ai", Role.GUEST, "EXTERNAL");
        };
    }

    private void seedIfMissing(UserRepository repo, PasswordEncoder encoder,
                               String name, String email, Role role, String location) {
        if (!repo.existsByEmail(email)) {
            repo.save(new User(name, email, encoder.encode("Password@123"), role, location));
        }
    }
}
