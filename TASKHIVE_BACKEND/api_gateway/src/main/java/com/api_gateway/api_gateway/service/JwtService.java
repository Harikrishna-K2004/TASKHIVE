package com.api_gateway.api_gateway.service;

import com.api_gateway.api_gateway.dto.TokenRequestDto;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    private String secret = "";

    public JwtService(){
        try {
            KeyGenerator keyGenerator = KeyGenerator.getInstance("HmacSHA256");
            SecretKey sk = keyGenerator.generateKey() ;
            secret = Base64.getEncoder().encodeToString(sk.getEncoded()) ;
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error during secret key generation"+ e);
        }
    }

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    private SecretKey key() {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(TokenRequestDto dto) {
        Date now = new Date(System.currentTimeMillis());
        Date exp = new Date(System.currentTimeMillis() + expirationMs);
        Map<String, Object> claims = new HashMap<>();

        String role = dto.getRole();

        claims.put("role", role);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(dto.getEmail()) // email
                .setIssuedAt(now)
                .setExpiration(exp)
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractUsername(String token) {
        return extractClaim(token , Claims::getSubject) ;
    }

    public <T> T extractClaim(String token , Function<Claims , T> claimResolver){
        final Claims claims = extractAllClaims(token) ;
        return claimResolver.apply(claims) ;
    }

    public Claims extractAllClaims(String token){
        return Jwts.parserBuilder()
                .setSigningKey(key())
                .build().parseClaimsJws(token).getBody() ;
    }

    public boolean isTokenValid(String token, UserDetails user) {
        String username = extractUsername(token);
        return username.equals(user.getUsername()) && !isExpired(token);
    }

    private boolean isExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token){
        return extractClaim(token , Claims::getExpiration) ;
    }

    public String extractRole(String token) {
        return extractClaim(token, claims -> claims.get("role", String.class));
    }

}


