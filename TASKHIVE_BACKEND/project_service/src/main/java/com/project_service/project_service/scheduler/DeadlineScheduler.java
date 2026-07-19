package com.project_service.project_service.scheduler;

import com.project_service.project_service.dto.NotificationRequestDto;
import com.project_service.project_service.entity.Project;
import com.project_service.project_service.entity.Task;
import com.project_service.project_service.entity.TaskStatus;
import com.project_service.project_service.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DeadlineScheduler {

    private final TaskRepository taskRepository;
    private final WebClient.Builder webClientBuilder;

    @Transactional
    @Scheduled(cron = "0 */10 * * * *") // every 10 minutes
    public void checkDeadlines() {
        LocalDateTime now = LocalDateTime.now();
        System.out.println("Scheduler running at: " + now);

        List<Task> allTasks = taskRepository.findAll();
        List<Task> updatedTasks = new ArrayList<>();

        for (Task task : allTasks) {
            if (task.getStatus() == TaskStatus.COMPLETED) {
                continue;
            }

            Project project = task.getProject();
            LocalDateTime deadline = task.getDeadline();

            // AFTER-deadline notification
            if (!task.isRemindedAfterDeadline() && now.isAfter(deadline)) {
                System.out.println("➡ AFTER-deadline notification for task: " + task.getTaskName());

                NotificationRequestDto dto = new NotificationRequestDto(
                        project.getMembers(),
                        "Deadline Over",
                        "The deadline for task \"" + task.getTaskName() + "\" in project \"" +
                                project.getProjectName() + "\" was on " + deadline + " and is now overdue."
                );
                sendNotification(dto);

                task.setRemindedBeforeDeadline(true);
                task.setRemindedAfterDeadline(true);
                updatedTasks.add(task);
            }

            // BEFORE-deadline notification
            if (!task.isRemindedBeforeDeadline()
                    && now.isAfter(deadline.minusHours(24))
                    && now.isBefore(deadline)) {
                System.out.println("➡ BEFORE-deadline notification for task: " + task.getTaskName());

                NotificationRequestDto dto = new NotificationRequestDto(
                        project.getMembers(),
                        "Deadline Approaching",
                        "The task \"" + task.getTaskName() + "\" in project \"" +
                                project.getProjectName() + "\" is due on " + deadline +
                                ". You have less than 24 hours remaining to complete it."
                );
                sendNotification(dto);

                task.setRemindedBeforeDeadline(true);
                updatedTasks.add(task);
            }
        }

        // Save only updated tasks
        if (!updatedTasks.isEmpty()) {
            taskRepository.saveAll(updatedTasks);
        }
    }

    private void sendNotification(NotificationRequestDto dto) {
        webClientBuilder.build()
                .post()
                .uri("http://member-service/member/send-notification")
                .bodyValue(dto)
                .retrieve()
                .toBodilessEntity()
                .block();
    }
}
