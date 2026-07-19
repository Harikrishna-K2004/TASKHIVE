package com.auth_service.auth_service.controller;

import com.auth_service.auth_service.dto.ResetConfirmDto;
import com.auth_service.auth_service.dto.ResetRequestDto;
import com.auth_service.auth_service.service.PasswordResetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth/password-reset")
@RequiredArgsConstructor
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    @PostMapping("/request")
    public ResponseEntity<?> requestReset(@RequestBody ResetRequestDto dto) {
        passwordResetService.requestReset(dto.getEmail());
        return ResponseEntity.ok("If the email exists, a reset link has been sent");
    }

    @PostMapping("/confirm")
    public ResponseEntity<?> confirmReset(@RequestBody ResetConfirmDto dto) {
        passwordResetService.confirmReset(
                dto.getToken(),
                dto.getNewPassword()
        );
        return ResponseEntity.ok("Password reset successful");
    }
}
