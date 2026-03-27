package com.petcare.app.controller;

import com.petcare.app.model.Order;
import com.petcare.app.model.User;
import com.petcare.app.repository.OrderRepository;
import com.petcare.app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    // Get all pending doctor approvals (Legacy, kept for compatibility if needed)
    @GetMapping("/pending-doctors")
    public List<User> getPendingDoctors() {
        return userRepository.findByRoleAndIsApproved("DOCTOR", 0);
    }

    // Get all doctors (Approved and Pending)
    @GetMapping("/doctors")
    public List<User> getAllDoctors() {
        return userRepository.findByRole("DOCTOR");
    }

    // Approve a doctor
    @PutMapping("/approve-doctor/{id}")
    public ResponseEntity<?> approveDoctor(@PathVariable("id") Long id) {
        User doctor = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        doctor.setIsApproved(1);
        userRepository.save(doctor);
        return ResponseEntity.ok(Map.of("message", "Doctor approved successfully"));
    }

    // Revoke a doctor's permissions
    @PutMapping("/revoke-doctor/{id}")
    public ResponseEntity<?> revokeDoctor(@PathVariable("id") Long id) {
        User doctor = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        doctor.setIsApproved(0);
        userRepository.save(doctor);
        return ResponseEntity.ok(Map.of("message", "Doctor permissions revoked successfully"));
    }

    // Get all orders for tracking management (Robust Version)
    @GetMapping("/orders")
    public ResponseEntity<?> getAllOrders() {
        try {
            List<Order> orders = orderRepository.findAll();
            java.util.List<java.util.Map<String, Object>> result = new java.util.ArrayList<>();

            for (Order order : orders) {
                java.util.Map<String, Object> map = new java.util.HashMap<>();
                map.put("id", order.getId());
                map.put("totalAmount", order.getTotalAmount() != null ? order.getTotalAmount() : 0.0);
                map.put("status", order.getStatus() != null ? order.getStatus() : "PLACED");
                map.put("orderDate", order.getOrderDate() != null ? order.getOrderDate().toString() : "");
                map.put("customerName", (order.getUser() != null) ? order.getUser().getFullName() : "Guest User");
                result.add(map);
            }

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // Update order status
    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable("id") Long id, @RequestParam("status") String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        orderRepository.save(order);
        return ResponseEntity.ok(Map.of("message", "Order status updated to " + status));
    }

    // Verify Admin Role in DB
    @GetMapping("/verify")
    public ResponseEntity<?> verifyAdmin(@RequestParam("email") String email) {
        try {
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null && "ADMIN".equalsIgnoreCase(user.getRole())) {
                return ResponseEntity.ok(Map.of("authorized", true));
            }
            return ResponseEntity.status(403).body(Map.of("authorized", false));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("authorized", false, "error", e.toString()));
        }
    }
}
