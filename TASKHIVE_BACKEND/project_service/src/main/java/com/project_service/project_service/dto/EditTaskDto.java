package com.project_service.project_service.dto;


import com.project_service.project_service.entity.Task;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class EditTaskDto {
    private Long taskId ;
    private Long projectId ;
    private Task newTask ;
}
