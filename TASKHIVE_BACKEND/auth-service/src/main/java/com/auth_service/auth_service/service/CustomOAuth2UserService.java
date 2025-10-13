package com.auth_service.auth_service.service;

import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        Map<String, Object> originalAttributes = oAuth2User.getAttributes();

        String provider = userRequest.getClientRegistration().getRegistrationId();
        System.out.println("OAuth2 provider: " + provider);
        System.out.println("OAuth2 attributes: " + originalAttributes);

        // Create a mutable copy of the attributes
        Map<String, Object> mutableAttributes = new HashMap<>(originalAttributes);

        // Extract or generate email
        String email = extractEmail(mutableAttributes, provider);
        System.out.println("Extracted email: " + email);

        // Determine the name attribute key
        String nameAttributeKey = determineNameAttributeKey(mutableAttributes, provider);
        System.out.println("Using name attribute key: " + nameAttributeKey);

        // Ensure we have a valid attribute key and value
        if (mutableAttributes.get(nameAttributeKey) == null) {
            // Fallback: use a guaranteed existing attribute
            if (mutableAttributes.containsKey("id")) {
                nameAttributeKey = "id";
            } else if (mutableAttributes.containsKey("login")) {
                nameAttributeKey = "login";
            } else if (mutableAttributes.containsKey("sub")) {
                nameAttributeKey = "sub";
            }
        }

        return new DefaultOAuth2User(
                Collections.singleton(() -> "USER"),
                mutableAttributes,
                nameAttributeKey
        );
    }

    private String extractEmail(Map<String, Object> attributes, String provider) {
        String email = null;

        if ("google".equals(provider)) {
            email = (String) attributes.get("email");
        } else if ("github".equals(provider)) {
            // GitHub may not return email in initial response
            email = (String) attributes.get("email");
            if (email == null) {
                // Use login + domain as fallback for GitHub
                String login = (String) attributes.get("login");
                if (login != null) {
                    email = login + "@github.com";
                    // Add this to attributes so it can be used
                    attributes.put("email", email);
                }
            }
        }

        // Final fallback if email is still null
        if (email == null) {
            email = "user-" + System.currentTimeMillis() + "@" + provider + ".com";
            attributes.put("email", email);
        }

        return email;
    }

    private String determineNameAttributeKey(Map<String, Object> attributes, String provider) {
        // Try to use email first if available
        if (attributes.containsKey("email") && attributes.get("email") != null) {
            return "email";
        }

        // GitHub specific
        if ("github".equals(provider) && attributes.containsKey("login")) {
            return "login";
        }

        // Google specific
        if ("google".equals(provider) && attributes.containsKey("sub")) {
            return "sub";
        }

        // Fallback to any available attribute
        if (attributes.containsKey("id")) return "id";
        if (attributes.containsKey("name")) return "name";
        if (attributes.containsKey("login")) return "login";
        if (attributes.containsKey("sub")) return "sub";

        // Final fallback
        return "id";
    }
}