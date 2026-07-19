package com.chat_service.chat_service.service;

import com.chat_service.chat_service.entity.ChatMessage;
import com.chat_service.chat_service.entity.ChatUser;
import com.chat_service.chat_service.entity.MessageStatus;
import com.chat_service.chat_service.repository.ChatMessageRepository;
import com.chat_service.chat_service.repository.ChatUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatService {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private ChatUserRepository chatUserRepository;

    // Register new user if not exists
    public ChatUser registerUser(String email, String name) {
        return chatUserRepository.findByEmail(email)
                .orElseGet(() -> {
                    ChatUser user = new ChatUser();
                    user.setEmail(email);
                    user.setName(name);
                    return chatUserRepository.save(user);
                });
    }

    // Save message
    public ChatMessage saveMessage(ChatMessage message) {
        message.setStatus(MessageStatus.SENT);
        return chatMessageRepository.save(message);
    }

    // Conversation between two users (both directions)
    public List<ChatMessage> getConversation(String user1, String user2) {
        return chatMessageRepository.findAll().stream()
                .filter(msg ->
                        (msg.getSenderEmail().equals(user1) && msg.getReceiverEmail().equals(user2)) ||
                                (msg.getSenderEmail().equals(user2) && msg.getReceiverEmail().equals(user1))
                )
                .toList();
    }

    // Inbox for receiver
    public List<ChatMessage> getInbox(String receiver) {
        return chatMessageRepository.findByReceiverEmail(receiver);
    }

//    public List<ChatMessage> updateMessageStatus(String email) {
//        return chatMessageRepository.findByReceiverEmail(receiver);
//    }
}

