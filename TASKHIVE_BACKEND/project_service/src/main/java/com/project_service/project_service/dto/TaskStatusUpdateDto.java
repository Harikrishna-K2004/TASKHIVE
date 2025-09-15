package com.project_service.project_service.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TaskStatusUpdateDto {
    private Long taskId ;
    private Long projectId ;
    private String memberEmail ;
    private String status ;
}
