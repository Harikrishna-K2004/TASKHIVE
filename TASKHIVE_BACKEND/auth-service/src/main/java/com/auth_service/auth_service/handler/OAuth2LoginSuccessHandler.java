package com.auth_service.auth_service.handler;

import com.auth_service.auth_service.entity.User;
import com.auth_service.auth_service.repository.UserRepository;
import com.auth_service.auth_service.util.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Value("${frontend.base-url:http://localhost:3000}")
    private String frontendBaseUrl;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User user = (OAuth2User) authentication.getPrincipal();
        String email = extractEmail(user);

        Optional<User> existingUser = userRepository.findByEmail(email);

        String redirectUrl;
        if (existingUser.isPresent()) {
            // Existing user - generate token and redirect to dashboard
            User userEntity = existingUser.get();
            String token = jwtService.generateGatewayToken(userEntity.getEmail(), userEntity.getRole().toString());

            redirectUrl = frontendBaseUrl + "/auth/sso-callback?token=" +
                    URLEncoder.encode(token, StandardCharsets.UTF_8);
        } else {
            // New user - redirect to registration with SSO token
            String ssoToken = jwtService.createSsoToken(email, 5 * 60);
            redirectUrl = frontendBaseUrl + "/auth/sso-callback?email=" +
                    URLEncoder.encode(email, StandardCharsets.UTF_8) +
                    "&sso_token=" + URLEncoder.encode(ssoToken, StandardCharsets.UTF_8);
        }

        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }

    private String extractEmail(OAuth2User oauthUser) {
        String email = oauthUser.getAttribute("email");
        if (email == null && oauthUser.getAttribute("login") != null) {
            email = oauthUser.getAttribute("login") + "@github.com";
        }
        return email;
    }
}