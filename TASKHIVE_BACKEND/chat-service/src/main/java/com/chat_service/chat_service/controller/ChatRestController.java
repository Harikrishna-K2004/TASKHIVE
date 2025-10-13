package com.chat_service.chat_service.controller;

import com.chat_service.chat_service.dto.ChatUserDto;
import com.chat_service.chat_service.entity.ChatMessage;
import com.chat_service.chat_service.entity.ChatUser;
import com.chat_service.chat_service.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/chat")
public class ChatRestController {

    @Autowired
    private ChatService chatService;

    @PostMapping("/register")
    public ChatUser registerUser(@RequestBody ChatUserDto user) {
        System.out.println("##################3 -> " + user.getEmail() + " " + user.getUsername());
        return chatService.registerUser(user.getEmail(), user.getUsername());
    }

    @GetMapping("/history")
    public List<ChatMessage> getChatHistory(
            @RequestParam String user1,
            @RequestParam String user2) {
        return chatService.getConversation(user1, user2);
    }

    @GetMapping("/inbox/{receiver}")
    public List<ChatMessage> getInbox(@PathVariable String receiver) {
        return chatService.getInbox(receiver);
    }

//    @PostMapping("/update-message-status/{email}")
//    public void updateMessageStatus(@PathVariable String email){
//        chatService
//    }
}

