package com.api_gateway.api_gateway.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SsoRegisterRequest {
    private String userName;
    private String role;
    private String email;
    private String ssoToken;
}
