package com.petcare.app.config;

import com.petcare.app.model.User;
import com.petcare.app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.findByEmail("admin@petcare.com").isEmpty()) {
            User admin = new User();
            admin.setFullName("Platform Administrator");
            admin.setEmail("admin@petcare.com");
            admin.setPassword("admin123");
            admin.setRole("ADMIN");
            admin.setIsApproved(1);
            userRepository.save(admin);
            System.out.println("Default Admin account created: admin@petcare.com / admin123");
        }
    }
}
