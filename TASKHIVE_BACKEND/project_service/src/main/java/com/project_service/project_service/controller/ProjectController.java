package com.project_service.project_service.controller;


import com.project_service.project_service.dto.*;
import com.project_service.project_service.entity.MemberTaskProgress;
import com.project_service.project_service.entity.Project;
import com.project_service.project_service.service.ProjectService;
import com.project_service.project_service.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/project")
public class ProjectController {


    @Autowired
    private ProjectService projectService ;


    @Autowired
    private TaskService taskService;

    @PostMapping("")
    public ResponseEntity<Project> addProject(@RequestBody Project project){
        Project savedProject = projectService.addProject(project) ;
        return new ResponseEntity<>(savedProject , HttpStatus.CREATED) ;
    }

    @PostMapping("/add-task")
    public ResponseEntity<Project> addTaskToProject(@RequestBody TaskRequest request){
        Project project = projectService.addTaskToProject(request.getProjectId() , request.getTask()) ;
        return new ResponseEntity<>(project , HttpStatus.OK) ;
    }

    @DeleteMapping("/remove-task")
    public ResponseEntity<String> removeTaskFromProject(@RequestBody TaskRemoveIds request){
        projectService.deleteTaskFromProject(request.getTaskId() , request.getProjectId());
        return new ResponseEntity<>("Deleted Successfully" , HttpStatus.OK) ;
    }

    @PostMapping("/id")
    public ResponseEntity<Project> getProject(@RequestBody IdRequestDto dto){
        Project project = projectService.getProjectById(dto.getId()) ;
        return new ResponseEntity<>(project , HttpStatus.OK) ;
    }

    @PutMapping("/edit-project")
    public ResponseEntity<Project> editProject(@RequestBody EditProjectDto dto) {
        Project updated = projectService.editProject(dto);
        return ResponseEntity.ok(updated);
    }


    @DeleteMapping("")
    public ResponseEntity<String> deleteProject(@RequestBody IdRequestDto dto){
        projectService.deleteProjectById(dto.getId());
        return new ResponseEntity<>("Project with Id : " + dto.getId() + " deleted successfully" , HttpStatus.OK) ;
    }

    @PostMapping("/all-manager-projects")
    public ResponseEntity<List<Project>> getAllProjectsOfManager(@RequestBody StringRequestDto dto){
        List<Project> projects = projectService.getProjectForManager(dto.getEmail()) ;
        return new ResponseEntity<>(projects , HttpStatus.OK) ;
    }

    @PostMapping("/all-member-projects")
    public ResponseEntity<List<Project>> getAllProjectsOfMember(@RequestBody StringRequestDto dto){
        List<Project> projects = projectService.getProjectForMember(dto.getEmail()) ;
        return new ResponseEntity<>(projects , HttpStatus.OK) ;
    }

    @PutMapping("/edit-task")
    public ResponseEntity<Project> editTask(@RequestBody EditTaskDto dto){
        Project project = taskService.editTask(dto.getTaskId() , dto.getProjectId() , dto.getNewTask()) ;
        return new ResponseEntity<>(project , HttpStatus.OK) ;
    }

    @PostMapping("/add-member")
    public ResponseEntity<Project> addMemberToProject(@RequestBody AddMemberDto dto){
        Project project = projectService.addMember(dto.getManagerEmail(), dto.getMemberEmail(), dto.getProjectId()) ;
        return new ResponseEntity<>(project , HttpStatus.OK) ;
    }

    @DeleteMapping("/remove-member")
    public ResponseEntity<Project> removeMemberFromProject(@RequestBody AddMemberDto dto){
        Project project = projectService.removeMember(dto.getManagerEmail(), dto.getMemberEmail(), dto.getProjectId()) ;
        return new ResponseEntity<>(project , HttpStatus.OK) ;
    }

    @PostMapping("/get-tasks-status")
    public ResponseEntity<Map<Long , MemberTaskProgress>> getTasksStatus(@RequestBody AllTasksStatusDto request){
        Map<Long , MemberTaskProgress> status = projectService.getTasksStatus(request.getProjectId() , request.getMemberEmail()) ;
        return new ResponseEntity<>(status , HttpStatus.OK) ;
    }

    @PostMapping("/update-task-status")
    public  ResponseEntity<Project> updateTaskStatus(@RequestBody TaskStatusUpdateDto dto){
        Project project = projectService.updateTaskStatus(dto.getTaskId(), dto.getProjectId(), dto.getMemberEmail(), dto.getStatus()) ;
        return new ResponseEntity<>(project , HttpStatus.OK) ;
    }

    @PostMapping("/byIds")
    public List<ProjectDto> getProjectsByIds(@RequestBody List<Long> ids){
        return projectService.getProjectsByIds(ids);
    }

    @PostMapping("/get-all-members-of-project")
    public ResponseEntity<List<String>> gerAllMembersOfAProject(@RequestBody IdRequestDto request){
        List<String> members = projectService.getAllMembersOfAProject(request.getId()) ;
        return new ResponseEntity<>(members , HttpStatus.OK) ;
    }

}
