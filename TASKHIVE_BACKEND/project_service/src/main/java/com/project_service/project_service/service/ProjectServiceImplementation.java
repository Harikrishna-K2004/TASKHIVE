package com.project_service.project_service.service;

import com.project_service.project_service.dto.*;
import com.project_service.project_service.entity.*;
import com.project_service.project_service.repository.ProjectRepository;
import jakarta.ws.rs.NotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;


@Service
public class ProjectServiceImplementation implements ProjectService{


    @Autowired
    private ProjectRepository projectRepository ;

    @Autowired
    private TaskService taskService ;

    @Autowired
    private WebClient.Builder webClientBuilder;


    @Transactional
    @Override
    public Project addProject(Project project) {
        Project savedProject =  projectRepository.save(project) ;
        try {
            webClientBuilder.build()
                    .post()
                    .uri("http://manager-service/manager/add-project")
                    .bodyValue(new AddMemberDto(savedProject.getManager(), "", savedProject.getId()))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            return savedProject;
        } catch (Exception e) {
            throw new RuntimeException("Failed to notify manager service. Transaction rolled back.", e);
        }
    }

    @Transactional
    @Override
    public Project addTaskToProject(Long projectId, Task task) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Invalid Project! Please refresh the page!..."));

        task.setProject(project);
        project.getTasks().add(task);
        project.getTasks().sort(Comparator.comparing(Task::getDeadline));
        return projectRepository.save(project);
    }


    @Override
    @Transactional
    public void deleteTaskFromProject(Long taskId , Long projectId) {
        Project project = projectRepository.findById(projectId).orElseThrow(() -> new RuntimeException(
                "Invalid Project! Please refresh the page!..."
        )) ;
        List<Task> newTask = project.getTasks() ;
        boolean completed = false ;
        for(int i = 0 ; i < newTask.size() ; i++){
            Task cur = newTask.get(i) ;
            if(Objects.equals(cur.getId(), taskId)){
                if(Objects.equals(cur.getStatus().toString(), "COMPLETED")) completed = true ;
                newTask.remove(i) ;
                break ;
            }
        }
        project.setTasks(newTask);
        Long count = project.getCompletedTaskCount() ;
        if(completed) {
            project.setCompletedTaskCount(count - 1);
        }
        else if(count == newTask.size()) project.setStatus(ProjectStatus.COMPLETED);
        taskService.deleteTask(taskId);
        projectRepository.save(project) ;
    }

    @Override
    public Project getProjectById(Long id) {
        return projectRepository.findById(id).orElseThrow(() -> new RuntimeException(
                "No project found with the Id : " + id
        ));
    }

    @Override
    @Transactional
    public void deleteProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No project found with the Id : " + id));

        webClientBuilder.build()
                .post()
                .uri("http://manager-service/manager/remove-project")
                .bodyValue(new AddMemberDto(project.getManager(), "", project.getId()))
                .retrieve()
                .bodyToMono(Void.class)
                .block();

        if (project.getMembers() != null && !project.getMembers().isEmpty()) {
            RemoveProjectFromMembersDto dto =
                    new RemoveProjectFromMembersDto(project.getMembers(), project.getId());

            webClientBuilder.build()
                    .post()
                    .uri("http://member-service/member/remove-project-from-members")
                    .bodyValue(dto)
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();
        }

        projectRepository.deleteById(id);
    }


    @Override
    public List<Project> getProjectForManager(String email) {
        return projectRepository.findManagerProjectsByEmail(email);
    }

    @Override
    public List<Project> getProjectForMember(String email) {
        return projectRepository.findMemberProjectByEmail(email);
    }

    @Override
    @Transactional
    public Project editTask(Long taskId, Long projectId , Task task) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("Invalid Project! Please refresh the page!...")
        ) ;
        List<Task> tasks = project.getTasks() ;
        for (Task value : tasks) {
            if (Objects.equals(value.getId(), taskId)) {
                value.setTaskName(task.getTaskName());
                value.setDescription(task.getDescription());
                value.setStatus(task.getStatus());
                value.setDeadline(task.getDeadline());
                break;
            }
        }
        tasks.sort(Comparator.comparing(Task::getDeadline));
        project.setTasks(tasks);

        return projectRepository.save(project) ;
    }

    @Override
    public Project addMember(String managerEmail, String memberEmail, Long projectId) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("404 project not found with id : " + projectId)
        ) ;
        if(!Objects.equals(project.getManager(), managerEmail)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        if (project.getMembers().contains(memberEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Member already in this project");
        }
        project.getMembers().add(memberEmail) ;
        webClientBuilder.build()
                .post()
                .uri("http://member-service/member/add-project")
                .bodyValue(new AddMemberDto(managerEmail, memberEmail, projectId))
                .retrieve()
                .bodyToMono(Void.class)
                .block();
        return projectRepository.save(project);
    }

    @Override
    public Project removeMember(String managerEmail, String memberEmail, Long projectId) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("404 project not found with id : " + projectId)
        ) ;
        if(!Objects.equals(project.getManager(), managerEmail)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        boolean removed = project.getMembers().remove(memberEmail) ;
        if(!removed) throw new NotFoundException("Member with email : " + memberEmail + " not found!") ;
        webClientBuilder.build()
                .post()
                .uri("http://member-service/member/remove-project")
                .bodyValue(new AddMemberDto(managerEmail, memberEmail, projectId))
                .retrieve()
                .bodyToMono(Void.class)
                .block();
        return projectRepository.save(project);
    }

    @Override
    @Transactional
    public Project updateTaskStatus(Long taskId, Long projectId, String memberEmail, String status) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("404 project not found with id : " + projectId)
        );
        if (!project.getMembers().contains(memberEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        List<Task> tasks = project.getTasks();
        for (Task task : tasks) {
            if (Objects.equals(task.getId(), taskId)) {
                TaskStatus newStatus = TaskStatus.valueOf(status);
                task.getMemberProgress().putIfAbsent(
                        memberEmail,
                        new MemberTaskProgress(TaskStatus.PENDING, LocalDateTime.now())
                );
                MemberTaskProgress memberProgress = task.getMemberProgress().get(memberEmail);
                TaskStatus oldStatus = memberProgress.getStatus();

                int completedCount = 0;
                int inProgressCount = 0;
                for (MemberTaskProgress p : task.getMemberProgress().values()) {
                    switch (p.getStatus()) {
                        case COMPLETED -> completedCount++;
                        case IN_PROGRESS -> inProgressCount++;
                    }
                }
                boolean wasTaskCompletedBefore = completedCount == task.getMemberProgress().size();
                boolean isTaskCompletedAfter = inProgressCount  >= project.getMembers().size() - 1 ;

                memberProgress.setStatus(newStatus);
                memberProgress.setUpdatedAt(LocalDateTime.now());

                if (wasTaskCompletedBefore && !isTaskCompletedAfter) {
                    Long current = project.getCompletedTaskCount() == null ? 0L : project.getCompletedTaskCount();
                    Long updated = Math.max(0L, current - 1);
                    project.setCompletedTaskCount(updated);
                    updateProjectStatus(projectId, updated);
                } else if (!wasTaskCompletedBefore && isTaskCompletedAfter) {
                    Long current = project.getCompletedTaskCount() == null ? 0L : project.getCompletedTaskCount();
                    Long updated = current + 1;
                    project.setCompletedTaskCount(updated);
                    updateProjectStatus(projectId, updated);
                }

                if (isTaskCompletedAfter) {
                    task.setStatus(TaskStatus.COMPLETED);
                    task.setRemindedBeforeDeadline(true);
                    task.setRemindedAfterDeadline(true);
                    task.setCompletedTime(LocalDateTime.now());

                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
                    NotificationRequestDto dto = new NotificationRequestDto(
                            project.getMembers(),
                            "Task Completed",
                            "The task \"" + task.getTaskName() + "\" in project \"" + project.getProjectName() +
                                    "\" has been marked as completed on " + LocalDateTime.now().format(formatter) + "."
                    );

                    webClientBuilder.build()
                            .post()
                            .uri("http://member-service/member/send-notification")
                            .bodyValue(dto)
                            .retrieve()
                            .toBodilessEntity()
                            .block();

                    dto.setReceivers(Collections.singletonList(project.getManager()));

                    webClientBuilder.build()
                            .post()
                            .uri("http://manager-service/manager/send-notification")
                            .bodyValue(dto)
                            .retrieve()
                            .toBodilessEntity()
                            .block();

                } else if (task.getMemberProgress().values().stream()
                        .anyMatch(p -> p.getStatus() == TaskStatus.IN_PROGRESS)) {
                    task.setStatus(TaskStatus.IN_PROGRESS);
                    task.setRemindedBeforeDeadline(false);
                    task.setRemindedAfterDeadline(false);
                    task.setCompletedTime(null);
                } else {
                    task.setStatus(TaskStatus.PENDING);
                    task.setRemindedBeforeDeadline(false);
                    task.setRemindedAfterDeadline(false);
                    task.setCompletedTime(null);
                }

                break;
            }
        }
        if(project.getCompletedTaskCount() < 0) project.setCompletedTaskCount(0L);
        if(project.getCompletedTaskCount() > project.getTasks().size()) project.setCompletedTaskCount((long)project.getTasks().size());
        project.setTasks(tasks);
        return projectRepository.save(project);
    }

    public void updateProjectStatus(Long projectId, Long completedTaskCount) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("404 project not found with id : " + projectId)
        );
        project.setCompletedTaskCount(completedTaskCount == null ? 0L : completedTaskCount);
        if (project.getTasks() != null && project.getTasks().size() == project.getCompletedTaskCount()) {
            project.setStatus(ProjectStatus.COMPLETED);
            project.setCompletedDate(LocalDateTime.now());

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
            NotificationRequestDto dto = new NotificationRequestDto(
                    project.getMembers(),
                    "Project Completed",
                    "The project \"" + project.getProjectName() + "\" has been successfully completed on "
                            + LocalDateTime.now().format(formatter) + ".\n\n"
                            + "Congratulations to the entire team for completing this project!"
            );
            webClientBuilder.build()
                    .post()
                    .uri("http://member-service/member/send-notification")
                    .bodyValue(dto)
                    .retrieve()
                    .toBodilessEntity()
                    .block();

            dto.setReceivers(Collections.singletonList(project.getManager()));

            webClientBuilder.build()
                    .post()
                    .uri("http://manager-service/manager/send-notification")
                    .bodyValue(dto)
                    .retrieve()
                    .toBodilessEntity()
                    .block();


        } else {
            project.setStatus(ProjectStatus.IN_PROGRESS);
            project.setCompletedDate(null);
        }

        projectRepository.save(project);
    }


    @Override
    public List<ProjectDto> getProjectsByIds(List<Long> ids) {
        List<Project> projects = projectRepository.findAllById(ids);
        return projects.stream()
                .map(p ->
                        new ProjectDto(p.getId(), p.getProjectName(),
                                p.getDescription(), p.getStartDate() ,
                                p.getEndDate() , p.getStatus().toString() ,
                                p.getManager()))
                .toList();
    }

    @Override
    public List<String> getAllMembersOfAProject(Long projectId) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("404 project not found with id : " + projectId)
        ) ;
        return project.getMembers() ;
    }

    @Override
    public Map<Long, MemberTaskProgress> getTasksStatus(Long projectId, String memberEmail) {
        Project project = projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("404 project not found with id : " + projectId)
        );

        Map<Long, MemberTaskProgress> allStatus = new HashMap<>();
        for (Task task : project.getTasks()) {
            Long key = task.getId();
            MemberTaskProgress progress = task.getMemberProgress()
                    .getOrDefault(memberEmail, new MemberTaskProgress(TaskStatus.PENDING, null));

            allStatus.put(key, progress);
        }
        return allStatus;
    }

    @Override
    @Transactional
    public Project editProject(EditProjectDto dto) {
        Project project = projectRepository.findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No project found with Id: " + dto.getId()));
        project.setProjectName(dto.getProjectName());
        project.setDescription(dto.getDescription());
        project.setEndDate(dto.getEndDate());
        project.setStatus(ProjectStatus.valueOf(dto.getStatus()));
        return projectRepository.save(project);
    }

}
