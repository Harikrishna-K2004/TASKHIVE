package com.auth_service.auth_service.service;

import com.auth_service.auth_service.entity.Role;
import com.auth_service.auth_service.entity.User;
import com.auth_service.auth_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    public User createUser(String userName, String email, String role) {
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            return existing.get();
        }
        User u = new User();
        u.setUsername(userName);
        u.setEmail(email);
        u.setRole(Role.valueOf(role));
        return userRepository.save(u);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
}

