package com.chat_service.chat_service.controller;


import com.chat_service.chat_service.entity.ChatMessage;
import com.chat_service.chat_service.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatService chatService;

    @MessageMapping("/chat")
    public void processMessage(@Payload ChatMessage chatMessage) {
        System.out.println(chatMessage);
        ChatMessage savedMessage = chatService.saveMessage(chatMessage);
        System.out.println(savedMessage);
        messagingTemplate.convertAndSend(
                "/topic/" + chatMessage.getReceiverEmail(),
                savedMessage
        );
    }
}

