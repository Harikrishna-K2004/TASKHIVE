package com.manager_service.manager_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DeleteNotificationDto {
    private Long id ;
    private String email ;
}
