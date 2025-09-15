package com.project_service.project_service.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "tasks") // You can name the table whatever you want
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 500)
    private String taskName;

    @Column(length = 50000)
    private String description;

    @Enumerated(EnumType.STRING)
    private TaskStatus status; // COMPLETED, PENDING, IN_PROGRESS

    private LocalDateTime deadline;
    private LocalDateTime completedTime ;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "task_member_progress", joinColumns = @JoinColumn(name = "task_id"))
    @MapKeyColumn(name = "member_email")
    private Map<String, MemberTaskProgress> memberProgress = new HashMap<>();

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    @JsonBackReference
    private Project project;

    private boolean remindedBeforeDeadline = false;
    private boolean remindedAfterDeadline  = false;

}
