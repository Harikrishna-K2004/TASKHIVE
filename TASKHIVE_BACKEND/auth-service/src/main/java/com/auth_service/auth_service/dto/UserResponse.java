package com.auth_service.auth_service.dto;

import lombok.Data;

@Data
public class UserResponse {
    private String email;
    private String password;
    private String role;
}
