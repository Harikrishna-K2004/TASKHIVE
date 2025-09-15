package com.project_service.project_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EditProjectDto {
    private Long id;
    private String projectName;
    private String description;
    private LocalDate endDate;
    private String status;
}

