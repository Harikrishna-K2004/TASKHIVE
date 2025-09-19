package com.project_service.project_service.service;

import com.project_service.project_service.dto.EditProjectDto;
import com.project_service.project_service.dto.ProjectDto;
import com.project_service.project_service.entity.MemberTaskProgress;
import com.project_service.project_service.entity.Project;
import com.project_service.project_service.entity.Task;

import java.util.List;
import java.util.Map;

public interface ProjectService{
    Project addProject(Project project) ;
    Project addTaskToProject(Long projectId, Task task) ;
    void deleteTaskFromProject(Long taskId , Long projectId) ;
    Project getProjectById(Long id) ;
    void deleteProjectById(Long id) ;
    List<Project> getProjectForManager(String email) ;
    List<Project> getProjectForMember(String email) ;
    Project editTask(Long taskId , Long projectId , Task task) ;
    Project addMember(String managerEmail , String memberEmail , Long projectId) ;
    Project removeMember(String managerEmail , String memberEmail , Long projectId) ;
    Project updateTaskStatus(Long taskId , Long projectId , String memberEmail , String status) ;
    List<ProjectDto> getProjectsByIds(List<Long> ids) ;
    List<String> getAllMembersOfAProject(Long projectId) ;
    Map<Long , MemberTaskProgress> getTasksStatus(Long projectId , String memberEmail) ;
    Project editProject(EditProjectDto dto);
    void updateProjectStatus(Long projectId, Long completedTaskCount) ;
}
