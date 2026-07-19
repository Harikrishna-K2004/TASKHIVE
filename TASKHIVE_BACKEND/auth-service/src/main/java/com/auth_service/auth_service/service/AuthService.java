package com.auth_service.auth_service.service;

import com.auth_service.auth_service.dto.*;
import com.auth_service.auth_service.entity.Role;
import com.auth_service.auth_service.entity.User;
import com.auth_service.auth_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    @Autowired
    private final UserRepository repo;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder(10) ;

    @Autowired
    private WebClient.Builder webClientBuilder;

    public AuthResponse register(RegisterRequest request) {
        if (repo.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }

        User user = User.builder()
                .username(request.getUserName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.valueOf(request.getRole()))
                .build();

        repo.save(user);

        // Generate token
        String token = webClientBuilder.build()
                .post()
                .uri("http://api-gateway/token/generate")
                .bodyValue(new TokenRequestDto(request.getEmail(), request.getRole()))
                .retrieve()
                .bodyToMono(String.class)
                .block();

        // Call respective microservices
        if (Objects.equals(request.getRole(), "MEMBER")) {
            webClientBuilder.build()
                    .post()
                    .uri("http://member-service/member")
                    .bodyValue(new UserDto(request.getUserName(), request.getEmail()))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();
        } else if (Objects.equals(request.getRole(), "MANAGER")) {
            webClientBuilder.build()
                    .post()
                    .uri("http://manager-service/manager")
                    .bodyValue(new UserDto(request.getUserName(), request.getEmail()))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();
        }

        webClientBuilder.build()
                .post()
                .uri("http://chat-service/chat/register")
                .bodyValue(new ChatUserDto(request.getUserName(), request.getEmail()))
                .retrieve()
                .bodyToMono(Void.class)
                .block();

        return new AuthResponse(token, request.getRole());
    }


    public AuthResponse login(LoginRequest request) {
        var user = repo.findByEmail(request.getEmail()).orElseThrow(() -> new RuntimeException("Invalid request, Please register first!"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials!");
        }

        // Build a lightweight UserDetails for token
        String token = webClientBuilder.build()
                .post()
                .uri("http://api-gateway/token/generate")
                .bodyValue(new TokenRequestDto(request.getEmail(), user.getRole().toString()))
                .retrieve()
                .bodyToMono(String.class)
                .block();
        return new AuthResponse(token , user.getRole().toString());
    }

    public UserResponse getUserByEmail(String email){
        String normalizedEmail = email.trim();
        User user = repo.findByEmailIgnoreCase(normalizedEmail)
                .orElse(repo.findByEmail(normalizedEmail)
                        .orElseThrow(() -> new RuntimeException("User not found with email: " + normalizedEmail)));

        UserResponse response = new UserResponse();
        response.setEmail(user.getEmail());
        response.setPassword(user.getPassword());
        response.setRole(user.getRole().toString());
        return response;
    }


    public AuthResponse registerSsoUser(SsoRegisterRequest request) {
        String email = request.getEmail().trim();
        if (repo.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already in use");
        }

        // Generate random password for SSO users
        String randomPassword = UUID.randomUUID().toString();

        User user = User.builder()
                .username(request.getUserName())
                .email(email)
                .password(passwordEncoder.encode(randomPassword))
                .role(Role.valueOf(request.getRole()))
                .build();

        repo.save(user);

        // Generate token
        String token = webClientBuilder.build()
                .post()
                .uri("http://api-gateway/token/generate")
                .bodyValue(new TokenRequestDto(email, request.getRole()))
                .retrieve()
                .bodyToMono(String.class)
                .block();

        // Call respective microservices
        if (Objects.equals(request.getRole(), "MEMBER")) {
            webClientBuilder.build()
                    .post()
                    .uri("http://member-service/member")
                    .bodyValue(new UserDto(request.getUserName(), email))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();
        } else if (Objects.equals(request.getRole(), "MANAGER")) {
            webClientBuilder.build()
                    .post()
                    .uri("http://manager-service/manager")
                    .bodyValue(new UserDto(request.getUserName(), email))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();
        }

        webClientBuilder.build()
                .post()
                .uri("http://chat-service/chat/register")
                .bodyValue(new ChatUserDto(request.getUserName(), email))
                .retrieve()
                .bodyToMono(Void.class)
                .block();

        return new AuthResponse(token, request.getRole());
    }

}


