package com.api_gateway.api_gateway.service;

import com.api_gateway.api_gateway.dto.EmailRequestDto;
import com.api_gateway.api_gateway.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import static org.springframework.security.core.userdetails.User.withUsername;

@Service
@RequiredArgsConstructor
public class AppUserDetailsService implements UserDetailsService {

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        throw new UnsupportedOperationException("Use loadUserByUsernameAndRole instead");
    }

    public UserDetails loadUserByUsernameAndRole(String email, String role) throws UsernameNotFoundException {
        String serviceUrl = "http://auth-service/auth/email";

        EmailRequestDto dto = new EmailRequestDto(email);

        UserResponse userResponse = webClientBuilder.build()
                .post()
                .uri(serviceUrl)
                .bodyValue(dto)
                .retrieve()
                .bodyToMono(UserResponse.class)
                .block();

        if (userResponse == null) {
            throw new UsernameNotFoundException("User not found: " + email);
        }

        return withUsername(userResponse.getEmail())
                .password(userResponse.getPassword())
                .authorities(userResponse.getRole())  // important!
                .build();
    }
}
