package com.chat_service.chat_service.repository;

import com.chat_service.chat_service.entity.ChatUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ChatUserRepository extends JpaRepository<ChatUser, Long> {
    Optional<ChatUser> findByEmail(String email);
}

