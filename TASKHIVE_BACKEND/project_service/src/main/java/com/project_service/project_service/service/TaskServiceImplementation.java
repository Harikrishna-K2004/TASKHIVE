package com.project_service.project_service.service;

import com.project_service.project_service.dto.NotificationRequestDto;
import com.project_service.project_service.entity.*;
import com.project_service.project_service.repository.ProjectRepository;
import com.project_service.project_service.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;


@Service
public class TaskServiceImplementation implements TaskService{

    @Autowired
    private TaskRepository taskRepository ;

    @Autowired
    private ProjectRepository projectRepository ;

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Override
    @Transactional
    public Project editTask(Long taskId, Long projectId , Task task) {
        Task oldTask = taskRepository.findById(taskId).orElseThrow(
                () -> new RuntimeException("Invalid Task! Please refresh the page!...")
        ) ;
        oldTask.setTaskName(task.getTaskName());
        oldTask.setDescription(task.getDescription());
        oldTask.setStatus(task.getStatus());
        oldTask.setDeadline(task.getDeadline());
        taskRepository.save(oldTask) ;
        return projectRepository.findById(projectId).orElseThrow(
                () -> new RuntimeException("Invalid Project! Please refresh the page!...")
        ) ;
    }

    @Override
    public void deleteTask(Long taskId) {
        taskRepository.deleteById(taskId);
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

        Task task = taskRepository.findById(taskId).orElseThrow(
                () -> new RuntimeException("Task not found with id : " + taskId)
        );

        TaskStatus newStatus = TaskStatus.valueOf(status);
        task.getMemberProgress().putIfAbsent(
                memberEmail,
                new MemberTaskProgress(TaskStatus.PENDING, LocalDateTime.now())
        );
        MemberTaskProgress memberProgress = task.getMemberProgress().get(memberEmail);
        memberProgress.setStatus(newStatus);
        memberProgress.setUpdatedAt(LocalDateTime.now());

        // recalc task status based on all members
        boolean allCompleted = task.getMemberProgress().values()
                .stream()
                .allMatch(p -> p.getStatus() == TaskStatus.COMPLETED);

        boolean anyInProgress = task.getMemberProgress().values()
                .stream()
                .anyMatch(p -> p.getStatus() == TaskStatus.IN_PROGRESS || p.getStatus() == TaskStatus.COMPLETED);

        TaskStatus finalStatus;
        LocalDateTime completedTime = null;
        boolean remindedBefore = false;
        boolean remindedAfter = false;

        if (allCompleted) {
            finalStatus = TaskStatus.COMPLETED;
            completedTime = LocalDateTime.now();
            remindedBefore = true;
            remindedAfter = true;

            // send notifications
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
            NotificationRequestDto dto = new NotificationRequestDto(
                    project.getMembers(),
                    "Task Completed",
                    "The task \"" + task.getTaskName() + "\" in project \"" + project.getProjectName() +
                            "\" has been marked as completed on " + completedTime.format(formatter) + "."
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

        } else if (anyInProgress) {
            finalStatus = TaskStatus.IN_PROGRESS;
        } else {
            finalStatus = TaskStatus.PENDING;
        }

        // persist task update efficiently
        taskRepository.updateTaskStatus(taskId, finalStatus, completedTime, remindedBefore, remindedAfter);

        // recalc project completed count from DB
        long completedTasks = taskRepository.countCompletedTasks(projectId);
        project.setCompletedTaskCount(completedTasks);
        updateProjectStatus(projectId, completedTasks);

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


}
