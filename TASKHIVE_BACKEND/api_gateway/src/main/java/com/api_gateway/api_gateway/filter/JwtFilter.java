package com.api_gateway.api_gateway.filter;

import com.api_gateway.api_gateway.service.AppUserDetailsService;
import com.api_gateway.api_gateway.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationContext;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

@Component
@RequiredArgsConstructor
public class JwtFilter implements WebFilter {

    private final JwtService jwtService;
    private final ApplicationContext context;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        if (HttpMethod.OPTIONS.equals(exchange.getRequest().getMethod())) {
            exchange.getRequest().getHeaders().forEach((k, v) ->
                    System.out.println("OPTIONS Header: " + k + " = " + v));
            return chain.filter(exchange);
        }


        String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return chain.filter(exchange);
        }

        String token = authHeader.substring(7);

        return Mono.justOrEmpty(jwtService.extractUsername(token))
                .flatMap(username -> {
                    String role = jwtService.extractRole(token);

                    // wrap blocking call
                    return Mono.fromCallable(() ->
                                    context.getBean(AppUserDetailsService.class)
                                            .loadUserByUsernameAndRole(username, role)
                            ).subscribeOn(Schedulers.boundedElastic())
                            .filter(user -> jwtService.isTokenValid(token, user))
                            .map(user -> new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
                })
                .flatMap(auth -> chain.filter(exchange)
                        .contextWrite(ReactiveSecurityContextHolder.withAuthentication(auth))
                )
                .switchIfEmpty(chain.filter(exchange));
    }
}
