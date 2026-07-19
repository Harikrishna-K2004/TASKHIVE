package com.project_service.project_service.repository;

import com.project_service.project_service.entity.Task;
import com.project_service.project_service.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    @Modifying
    @Query("UPDATE Task t SET t.status = :status, t.completedTime = :completedTime, " +
            "t.remindedBeforeDeadline = :remindedBefore, t.remindedAfterDeadline = :remindedAfter " +
            "WHERE t.id = :taskId")
    int updateTaskStatus(@Param("taskId") Long taskId,
                         @Param("status") TaskStatus status,
                         @Param("completedTime") LocalDateTime completedTime,
                         @Param("remindedBefore") boolean remindedBefore,
                         @Param("remindedAfter") boolean remindedAfter);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.project.id = :projectId AND t.status = 'COMPLETED'")
    long countCompletedTasks(@Param("projectId") Long projectId);
}

