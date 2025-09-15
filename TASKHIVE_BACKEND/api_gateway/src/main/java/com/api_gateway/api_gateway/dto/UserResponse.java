package com.api_gateway.api_gateway.dto;

import lombok.Data;

@Data
public class UserResponse {
    private String email;
    private String password;
    private String role;
}