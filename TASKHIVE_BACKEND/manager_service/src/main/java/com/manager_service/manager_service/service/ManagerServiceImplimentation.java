package com.manager_service.manager_service.service;


import com.manager_service.manager_service.dto.ProjectDto;
import com.manager_service.manager_service.dto.UserDto;
import com.manager_service.manager_service.entity.Manager;
import com.manager_service.manager_service.entity.Notification;
import com.manager_service.manager_service.repository.ManagerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ManagerServiceImplimentation implements ManagerService {


    @Autowired
    private ManagerRepository managerRepository ;

    @Autowired
    private WebClient.Builder webClientBuilder;

    @Autowired
    private JavaMailSender javaMailSender;


    @Override
    public Manager addNewManager(UserDto dto) {
        Manager manager = new Manager() ;
        manager.setUsername(dto.getUsername());
        manager.setEmail(dto.getEmail());
        return managerRepository.save(manager);
    }

    @Override
    public Manager getManagerByEmail(String email) {
        return managerRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("No user found with email : " + email));
    }

    @Override
    @Transactional
    public void deleteManagerByEmail(String email) {
        managerRepository.deleteByEmail(email);
    }

    @Override
    public List<ProjectDto> getProjectsForManager(String email) {
        Manager manager = managerRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("No user found with email : " + email));
        List<Long> projectIds = manager.getProjects();
        if(projectIds.isEmpty()) return new ArrayList<>() ;

        return webClientBuilder.build()
                .post()
                .uri("http://project-service/project/byIds")
                .bodyValue(projectIds)
                .retrieve()
                .bodyToFlux(ProjectDto.class)
                .collectList()
                .block();
    }

    @Override
    public void addProject(String managerEmail, Long projectId) {
        Manager manager = managerRepository.findByEmail(managerEmail).orElseThrow(() -> new RuntimeException("No user found with email : " + managerEmail));
        manager.getProjects().add(projectId) ;
        managerRepository.save(manager) ;
    }

    @Override
    public void removeProject(String managerEmail, Long projectId) {
        Manager manager = managerRepository.findByEmail(managerEmail).orElseThrow(() -> new RuntimeException("No user found with email : " + managerEmail));
        if(!manager.getProjects().contains(projectId)) throw new RuntimeException("Project not found") ;
        manager.getProjects().remove(projectId) ;
        managerRepository.save(manager) ;
    }

    @Override
    public void notifyManagers(List<String> receivers, String subject, String message) {
        for(String email : receivers){
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setTo(email);
            mail.setSubject(subject);
            mail.setText(message);
            javaMailSender.send(mail);
            Manager manager = managerRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Member Not Found"));
            if(manager.getNotifications() == null){
                manager.setNotifications(new ArrayList<>());
            }

            Notification notification = new Notification() ;
            notification.setSubject(subject);
            notification.setMessage(message);
            notification.setTime(LocalDateTime.now());

            manager.getNotifications().add(notification);
            managerRepository.save(manager);
        }
    }

    @Override
    public void clearAllNotification(String email) {
        Manager manager = managerRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("No user found with email : " + email));
        manager.setNotifications(new ArrayList<>());
        managerRepository.save(manager) ;
    }

    @Override
    @Transactional
    public void clearNotificationById(String email, Long id) {
        Manager manager = managerRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("No user found with email : " + email));
        Notification toRemove = manager.getNotifications().stream()
                .filter(n -> n.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Notification not found with id : " + id));

        manager.getNotifications().remove(toRemove);
        managerRepository.save(manager);
    }
}
