package com.manager_service.manager_service.dto;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Embeddable
public class NotificationDto {
    private String subject;

    @Column(length = 10000)
    private String message;
    private LocalDateTime time;
}