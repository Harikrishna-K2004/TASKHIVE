package com.project_service.project_service.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "projects")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 200)
    private String projectName;

    @Column(length = 50000)
    private String description;

    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime completedDate;

    @Enumerated(EnumType.STRING)
    private ProjectStatus status; // COMPLETED, PENDING, IN_PROGRESS

    private String manager;
    private String managerUserName;

    @ElementCollection
    private List<String> members = new ArrayList<>();

    private Long completedTaskCount = 0L ;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Task> tasks = new ArrayList<>();
}
