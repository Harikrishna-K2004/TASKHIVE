package com.project_service.project_service.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TaskRemoveIds {
    public Long taskId ;
    public Long projectId ;
}
