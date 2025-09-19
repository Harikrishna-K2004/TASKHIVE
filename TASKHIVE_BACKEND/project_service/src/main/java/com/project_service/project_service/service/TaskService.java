package com.project_service.project_service.service;

import com.project_service.project_service.entity.Project;
import com.project_service.project_service.entity.Task;

public interface TaskService {
    Project editTask(Long taskId, Long projectId , Task task) ;
    void deleteTask(Long taskId) ;
    Project updateTaskStatus(Long taskId , Long projectId , String memberEmail , String status) ;
}
