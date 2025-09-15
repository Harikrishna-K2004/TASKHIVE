package com.project_service.project_service.scheduler;

import com.project_service.project_service.dto.NotificationRequestDto;
import com.project_service.project_service.entity.Project;
import com.project_service.project_service.entity.Task;
import com.project_service.project_service.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DeadlineScheduler {

    @Autowired
    private final ProjectRepository projectRepository;

    @Autowired
    private final WebClient.Builder webClientBuilder;

    @Transactional
    @Scheduled(cron = "0 * * * * *")  // every minute (for testing)
    public void checkDeadlines() {

        LocalDateTime now = LocalDateTime.now();
        System.out.println("Scheduler is running at: " + now);  // 🔎 see if scheduler is executed

        List<Project> projects = projectRepository.findAll();

        for (Project project : projects) {
            for (Task task : project.getTasks()) {

                LocalDateTime deadline = task.getDeadline();

                // 24 hours before deadline
                if (!task.isRemindedBeforeDeadline()
                        && deadline.minusHours(24).isBefore(now)
                        && deadline.isAfter(now)) {

                    System.out.println("➡ Sending BEFORE-deadline notification for task: " + task.getTaskName());

                    NotificationRequestDto dto = new NotificationRequestDto(
                            project.getMembers(),
                            "Deadline Approaching",
                            "Task \"" + task.getTaskName() + "\" will expire in 24 hours"
                    );

                    webClientBuilder.build()
                            .post()
                            .uri("http://member-service/member/send-notification")
                            .bodyValue(dto)
                            .retrieve()
                            .toBodilessEntity()
                            .block();

                    task.setRemindedBeforeDeadline(true);
                    projectRepository.save(project);  // updates task because of cascade

                }

                // After deadline
                if (!task.isRemindedAfterDeadline()
                        && deadline.isBefore(now)) {

                    System.out.println("➡ Sending AFTER-deadline notification for task: " + task.getTaskName());

                    NotificationRequestDto dto = new NotificationRequestDto(
                            project.getMembers(),
                            "Deadline Over",
                            "Task \"" + task.getTaskName() + "\" deadline has passed"
                    );

                    webClientBuilder.build()
                            .post()
                            .uri("http://member-service/member/send-notification")
                            .bodyValue(dto)
                            .retrieve()
                            .toBodilessEntity()
                            .block();

                    task.setRemindedAfterDeadline(true);
                    projectRepository.save(project);
                }
            }
        }
    }
}
