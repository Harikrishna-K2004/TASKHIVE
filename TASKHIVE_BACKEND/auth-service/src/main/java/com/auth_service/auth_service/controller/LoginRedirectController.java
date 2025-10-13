package com.auth_service.auth_service.controller;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import java.io.IOException;

@Controller
public class LoginRedirectController {

    @Value("${frontend.login.url:http://localhost:3000/auth/login}")
    private String frontendLoginUrl;

    @GetMapping("/auth/login")
    public void redirectToFrontendLogin(HttpServletResponse response) throws IOException {
        // Simple server-side redirect to frontend login page (SPA)
        response.sendRedirect(frontendLoginUrl);
    }

    // Optional health/check endpoint for debugging
    @GetMapping("/public/health")
    public String health() {
        return "OK";
    }
}
