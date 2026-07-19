package com.auth_service.auth_service.controller;

import com.auth_service.auth_service.dto.AuthResponse;
import com.auth_service.auth_service.dto.SsoRegisterRequest;
import com.auth_service.auth_service.service.AuthService;
import com.auth_service.auth_service.util.JwtService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@RestController
@RequestMapping("/auth/sso")
@RequiredArgsConstructor
public class SsoController {

    private final AuthService authService;
    private final WebClient.Builder webClientBuilder;

    @Autowired
    private JwtService jwtService ;

    @Value("${app.gateway.token-url}")
    private String gatewayTokenUrl;

    @PostMapping("/register")
    public ResponseEntity<?> finalizeSso(@RequestBody SsoRegisterRequest dto) {
        try {
            Claims claims = jwtService.verify(dto.getSsoToken());
            if (!claims.getSubject().equals(dto.getEmail())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "SSO token email mismatch"));
            }

            // Use the SSO-specific registration method
            AuthResponse authResponse = authService.registerSsoUser(dto);

            return ResponseEntity.ok(Map.of(
                    "token", authResponse.getToken(),
                    "role", authResponse.getRole(),
                    "message", "Registration successful"
            ));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "SSO registration failed: " + e.getMessage()));
        }
    }



    @GetMapping("/success")
    public ResponseEntity<?> ssoSuccess(@AuthenticationPrincipal OAuth2User oauthUser) {
        String email = oauthUser.getAttribute("email");
        if (email == null && oauthUser.getAttribute("login") != null) {
            email = oauthUser.getAttribute("login") + "@github.com";
        }
        if (email == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "No email available from provider"));
        }

        return ResponseEntity.ok(Map.of("email", email));
    }
}
