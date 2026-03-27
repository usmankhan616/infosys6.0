package com.petcare.app.repository;

import com.petcare.app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    java.util.List<User> findByRoleAndIsApproved(String role, Integer isApproved);

    java.util.List<User> findByRole(String role);
}