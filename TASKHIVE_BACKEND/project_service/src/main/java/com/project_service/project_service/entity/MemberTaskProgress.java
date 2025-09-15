package com.project_service.project_service.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Embeddable
@Data
@AllArgsConstructor
@NoArgsConstructor
public class MemberTaskProgress {
    @Enumerated(EnumType.STRING)
    @Column(name = "member_status")
    private TaskStatus status;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
