package com.project_service.project_service.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AllTasksStatusDto {
    public Long projectId ;
    public String memberEmail ;
}
