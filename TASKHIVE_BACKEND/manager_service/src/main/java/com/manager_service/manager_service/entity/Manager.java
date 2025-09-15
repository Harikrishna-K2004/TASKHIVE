package com.manager_service.manager_service.entity;

import com.manager_service.manager_service.dto.NotificationDto;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "managers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Manager {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    private String fullName;

    private String profileImageUrl;
    private List<Long> projects = new ArrayList<>();

    @ElementCollection
    private List<NotificationDto> notifications = new ArrayList<>();

}
