package com.manager_service.manager_service.controller;


import com.manager_service.manager_service.dto.*;
import com.manager_service.manager_service.entity.Manager;
import com.manager_service.manager_service.service.ManagerService;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/manager")

public class ManagerController {

    @Autowired
    private ManagerService managerService ;

    @PostMapping("")
    public ResponseEntity<Manager> addNewManager(@RequestBody UserDto dto){
        Manager savedManager = managerService.addNewManager(dto) ;
        return new ResponseEntity<>(savedManager, HttpStatus.CREATED);
    }

    @PostMapping("/email")
    public ResponseEntity<Manager> getManager(@RequestBody EmailRequestDto emailRequestDto){
        Manager manager = managerService.getManagerByEmail(emailRequestDto.getEmail()) ;
        System.out.println(manager);
        return new ResponseEntity<>(manager, HttpStatus.OK);
    }

    @DeleteMapping
    public ResponseEntity<String> deleteManager(@RequestBody EmailRequestDto emailRequestDto){
        managerService.deleteManagerByEmail(emailRequestDto.getEmail());
        return new ResponseEntity<>("Manager with email : " + emailRequestDto.getEmail() + " has been deleted successfully!", HttpStatus.OK);
    }

    @PostMapping("/manager-projects-by-ids")
    public ResponseEntity<List<ProjectDto>> getAllManagerProjectsByProjectIds(@RequestBody EmailRequestDto requestDto){
        List<ProjectDto> projects = managerService.getProjectsForManager(requestDto.getEmail()) ;
        return new ResponseEntity<>(projects , HttpStatus.OK) ;
    }

    @PostMapping("/add-project")
    public void addProject(@RequestBody AddMemberDto dto){
        managerService.addProject(dto.getManagerEmail(), dto.getProjectId());
    }

    @PostMapping("/remove-project")
    public void removeProject(@RequestBody AddMemberDto dto){
        managerService.removeProject(dto.getManagerEmail(), dto.getProjectId());
    }

    @PostMapping("/send-notification")
    public ResponseEntity<?> notifyManagers(@RequestBody NotificationRequestDto dto){
        managerService.notifyManagers(dto.getReceivers(), dto.getSubject(), dto.getMessage());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear-all-notification")
    public ResponseEntity<String> deleteNotification(@RequestBody EmailRequestDto request){
        managerService.clearAllNotification(request.getEmail());
        return new ResponseEntity<>("Cleared All Notification" , HttpStatus.OK) ;
    }

    @DeleteMapping("/clear-notification")
    public ResponseEntity<String> deleteNotificationById(@RequestBody DeleteNotificationDto request){
        managerService.clearNotificationById(request.getEmail() , request.getId());
        return new ResponseEntity<>("Cleared Notification" , HttpStatus.OK) ;
    }
}
