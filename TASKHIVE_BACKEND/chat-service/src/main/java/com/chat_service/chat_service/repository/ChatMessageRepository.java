package com.chat_service.chat_service.repository;

import com.chat_service.chat_service.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findBySenderEmailAndReceiverEmail(String sender, String receiver);
    List<ChatMessage> findByReceiverEmail(String receiver);
}

