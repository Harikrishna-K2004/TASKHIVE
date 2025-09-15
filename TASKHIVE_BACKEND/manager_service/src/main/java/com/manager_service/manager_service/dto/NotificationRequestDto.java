package com.manager_service.manager_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class NotificationRequestDto {
    private List<String> receivers;
    private String subject;
    private String message;
}

