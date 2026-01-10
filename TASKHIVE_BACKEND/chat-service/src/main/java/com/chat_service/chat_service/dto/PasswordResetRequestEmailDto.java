package com.chat_service.chat_service.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PasswordResetRequestEmailDto {
    private String userEmail ;
    private String token ;
}
