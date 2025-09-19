package com.manager_service.manager_service.service;

import com.manager_service.manager_service.dto.ProjectDto;
import com.manager_service.manager_service.dto.UserDto;
import com.manager_service.manager_service.entity.Manager;

import java.util.List;

public interface ManagerService {
    Manager addNewManager(UserDto dto) ;
    Manager getManagerByEmail(String email) ;
    void deleteManagerByEmail(String email) ;
    List<ProjectDto> getProjectsForManager(String email) ;
    void addProject(String managerEmail , Long projectId) ;
    void removeProject(String managerEmail , Long projectId) ;
    void notifyManagers(List<String> receivers, String subject, String message) ;
    void clearAllNotification(String email) ;
    void clearNotificationById(String email , Long id) ;
}
