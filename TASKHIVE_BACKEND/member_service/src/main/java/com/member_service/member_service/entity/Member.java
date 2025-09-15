package com.member_service.member_service.entity;

import com.member_service.member_service.dto.NotificationDto;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "members")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    private String fullName;

    @ElementCollection
    private List<String> skills = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private Availability availability;

    private String profileImageUrl;

    private List<Long> projects = new ArrayList<>();

    @ElementCollection
    private List<NotificationDto> notifications = new ArrayList<>();

}

