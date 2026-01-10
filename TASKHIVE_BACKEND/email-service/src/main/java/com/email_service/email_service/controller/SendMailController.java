package com.email_service.email_service.controller;


import com.email_service.email_service.dto.PasswordResetRequestMailDto;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/send")
public class SendMailController {

    private final JavaMailSender mailSender;

    public SendMailController(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @PostMapping("/password-reset-mail")
    public ResponseEntity<String> sendPasswordResetMail(
            @RequestBody PasswordResetRequestMailDto dto) {

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(dto.getEmail());
        message.setSubject("TaskHive - Password Reset");
        message.setText(
                "Hello,\n\n" +
                        "Click the link below to reset your password:\n\n" +
                        dto.getResetLink() + "\n\n" +
                        "This link is valid for 15 minutes.\n\n" +
                        "If you did not request this, please ignore this email.\n\n" +
                        "— TaskHive Team"
        );

        System.out.println();
        System.out.println();
        System.out.println();
        System.out.println("Reset link" + dto.getResetLink());

        mailSender.send(message);

        return ResponseEntity.ok("Password reset email sent");
    }
}
