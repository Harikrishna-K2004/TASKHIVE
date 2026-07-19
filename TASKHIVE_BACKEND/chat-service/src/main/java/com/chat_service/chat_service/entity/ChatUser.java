package com.chat_service.chat_service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "chat_users")
@Data
public class ChatUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    private String name;
}
