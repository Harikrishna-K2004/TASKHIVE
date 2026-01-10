package com.auth_service.auth_service.service;

import com.auth_service.auth_service.dto.PasswordResetRequestDto;
import com.auth_service.auth_service.entity.PasswordResetToken;
import com.auth_service.auth_service.entity.User;
import com.auth_service.auth_service.repository.PasswordResetTokenRepository;
import com.auth_service.auth_service.repository.UserRepository;
import com.auth_service.auth_service.util.TokenUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    @Autowired
    private final UserRepository userRepository;

    @Autowired
    private final PasswordResetTokenRepository tokenRepository;

    @Autowired
    private final PasswordEncoder passwordEncoder;

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Value("${app.frontend.reset-url}")
    private String frontendUrl;

    @Value("${app.email-service.base-url}")
    private String emailServiceBaseUrl;

    @Value("${app.auth.token-expiry-time}")
    private int expiryMinutes;

    private final int EXPIRY_MINUTES = expiryMinutes;

    public void requestReset(String email) {

        userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

        String rawToken = TokenUtil.generateToken();
        String tokenHash = passwordEncoder.encode(rawToken);

        PasswordResetToken token = tokenRepository
                .findByEmail(email)
                .orElse(new PasswordResetToken());

        token.setEmail(email);
        token.setTokenHash(tokenHash);
        token.setExpiryTime(
                LocalDateTime.now().plusMinutes(expiryMinutes)
        );
        tokenRepository.save(token);

        String resetLink = frontendUrl + "/auth/reset-password?token=" + rawToken;

        System.out.println();
        System.out.println();
        System.out.println(resetLink);

        webClientBuilder.build()
                .post()
                .uri(emailServiceBaseUrl + "/send/password-reset-mail")
                .bodyValue(new PasswordResetRequestDto(email , resetLink))
                .retrieve()
                .bodyToMono(String.class)
                .block();
    }


    @Transactional
    public void confirmReset(String rawToken, String newPassword) {

        PasswordResetToken token = tokenRepository.findAll()
                .stream()
                .filter(t -> passwordEncoder.matches(rawToken, t.getTokenHash()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Invalid token"));

        if (token.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }

        User user = userRepository.findByEmail(token.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        tokenRepository.deleteByEmail(token.getEmail());
    }
}
