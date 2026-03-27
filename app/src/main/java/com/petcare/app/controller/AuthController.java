package com.petcare.app.controller;

import com.petcare.app.model.User;
import com.petcare.app.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000") // Mandatory to prevent CORS/Network errors
public class AuthController {

    @Autowired
    private UserService userService;

    private static final Set<String> BLOCKED_DOMAINS = Set.of(
            "yopmail.com", "mailinator.com", "tempmail.com", "10minutemail.com",
            "guerrillamail.com", "temp-mail.org", "throwawaymail.com", "ethreal.email"
    );

    // --- NEW: Fetch all Doctors for the Appointment Module ---
    @GetMapping("/doctors")
    public List<User> getAllDoctors() {
        // Now correctly calls the updated service method
        return userService.getAllUsers().stream()
                .filter(user -> "DOCTOR".equalsIgnoreCase(user.getRole()))
                .collect(Collectors.toList());
    }

    @GetMapping("/profile")
    public User getProfile(@RequestParam("email") String email) {
        return userService.getUserByEmail(email);
    }

    @GetMapping("/check-email")
    public ResponseEntity<Boolean> checkEmail(@RequestParam("email") String email) {
        System.out.println("Checking email: " + email);
        boolean exists = userService.emailExists(email);
        System.out.println("Email exists: " + exists);
        return ResponseEntity.ok(exists);
    }

    @DeleteMapping("/delete")
    public String deleteAccount(@RequestParam("email") String email) {
        User user = userService.getUserByEmail(email);
        if (user != null) {
            userService.deleteUser(user.getId());
            return "Deleted";
        }
        return "User not found";
    }

    @PutMapping("/change-password")
    public String changePassword(@RequestParam("email") String email, @RequestParam("newPassword") String newPassword) {
        User user = userService.getUserByEmail(email);
        if (user != null) {
            user.setPassword(newPassword);
            userService.registerUser(user);
            return "Password Updated";
        }
        return "User not found";
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signUp(@RequestBody User user) {
        if (user.getEmail() != null && user.getEmail().contains("@")) {
            String domain = user.getEmail().substring(user.getEmail().indexOf("@") + 1).toLowerCase();
            if (BLOCKED_DOMAINS.contains(domain)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Temporary email addresses are not allowed. Please use a valid email."));
            }
        }

        if ("DOCTOR".equalsIgnoreCase(user.getRole())) {
            user.setAvailable(1);
            user.setIsApproved(0); // Doctors need admin approval
        } else {
            user.setIsApproved(1); // Normal users are auto-approved
        }
        User registeredUser = userService.registerUser(user);
        return ResponseEntity.ok(registeredUser);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        User found = userService.login(user.getEmail(), user.getPassword());
        if (found != null) {
            if (found.getIsApproved() != null && found.getIsApproved() == 0) {
                return ResponseEntity.status(403).body(Map.of("message", "Account pending admin approval"));
            }
            return ResponseEntity.ok(new LoginResponse("Login Successful", found.getRole()));
        }
        return ResponseEntity.status(401).body(Map.of("message", "Invalid Credentials"));
    }

    static class LoginResponse {
        public String message;
        public String role;

        public LoginResponse(String m, String r) {
            this.message = m;
            this.role = r;
        }
    }

    @PutMapping("/availability")
    public ResponseEntity<?> updateAvailability(@RequestParam("email") String email,
            @RequestParam("status") boolean status) {
        User user = userService.getUserByEmail(email);
        if (user != null) {
            // Convert boolean from frontend to 0/1 for the database
            user.setAvailable(status ? 1 : 0);
            userService.registerUser(user);
            return ResponseEntity.ok("Status Updated Successfully");
        }
        return ResponseEntity.status(404).body("User not found");
    }
}
