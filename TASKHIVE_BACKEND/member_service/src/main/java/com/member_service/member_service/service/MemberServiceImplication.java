package com.member_service.member_service.service;

import com.member_service.member_service.dto.ProjectDto;
import com.member_service.member_service.dto.UserDto;
import com.member_service.member_service.entity.Member;
import com.member_service.member_service.entity.Notification;
import com.member_service.member_service.repository.MemberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;


@Service
public class MemberServiceImplication implements MemberService {

    @Autowired
    private MemberRepository memberRepository ;


    @Autowired
    private WebClient.Builder webClientBuilder;

    @Autowired
    private JavaMailSender javaMailSender;


    @Override
    public Member addNewMember(UserDto dto) {
        Member member = new Member() ;
        member.setUsername(dto.getUsername());
        member.setEmail(dto.getEmail());
        return memberRepository.save(member);
    }

    @Override
    public Member getMemberByEmail(String email) {
        return memberRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("No user found with email : " + email));
    }

    @Override
    public List<Member> getAllMembers() {
        return memberRepository.findAll() ;
    }

    @Override
    @Transactional
    public void deleteMemberByEmail(String email) {
        memberRepository.deleteByEmail(email) ;
    }

    @Override
    public List<ProjectDto> getProjectsForMember(String email) {
        Member member = memberRepository.findByEmail(email).orElseThrow(
                () -> new RuntimeException("Member not found")
        );
        List<Long> projectIds = member.getProjects();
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
    public void addProject(String memberEmail, Long projectId) {
        Member member = memberRepository.findByEmail(memberEmail).orElseThrow(
                () -> new RuntimeException("Member not found")
        );
        member.getProjects().add(projectId) ;
        memberRepository.save(member) ;
    }

    @Override
    public void removeProject(String memberEmail, Long projectId) {
        Member member = memberRepository.findByEmail(memberEmail).orElseThrow(
                () -> new RuntimeException("Member not found")
        );
        if(!member.getProjects().contains(projectId)) throw new RuntimeException("Project not found") ;
        member.getProjects().remove(projectId) ;
        memberRepository.save(member) ;
    }

    @Override
    public void notifyMembers(List<String> receivers, String subject, String message) {
        for(String email : receivers){
            if(Objects.equals(email, "bob@gmail.com")) continue ;
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom("taskhive.noreply@gmail.com");
            mail.setTo(email);
            mail.setSubject(subject);
            mail.setText(message);
            javaMailSender.send(mail);
            Member member = memberRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Member Not Found"));
            if(member.getNotifications() == null){
                member.setNotifications(new ArrayList<>());
            }

            Notification notification = new Notification() ;
            notification.setSubject(subject);
            notification.setMessage(message);
            notification.setTime(LocalDateTime.now());

            member.getNotifications().add(notification);
            memberRepository.save(member);
        }
    }

    @Override
    public List<String> getCurrentSkills(String email) {
        Member member = memberRepository.findByEmail(email).orElseThrow(
                () -> new RuntimeException("User not found with email : " + email)) ;
         return member.getSkills() ;
    }

    @Override
    public Member addSkills(String memberEmail , List<String> skills) {
        Member member = memberRepository.findByEmail(memberEmail).orElseThrow(
                () -> new RuntimeException("User not found with email : " + memberEmail)) ;

        member.setSkills(skills);
        return memberRepository.save(member) ;
    }

    @Override
    public void clearAllNotification(String email) {
        Member member = memberRepository.findByEmail(email).orElseThrow(
                () -> new RuntimeException("User not found with email : " + email)) ;
        member.setNotifications(new ArrayList<>());
        memberRepository.save(member) ;
    }

    @Override
    @Transactional
    public void clearNotificationById(String email, Long id) {
        Member member = memberRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email : " + email));

        Notification toRemove = member.getNotifications().stream()
                .filter(n -> n.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Notification not found with id : " + id));

        member.getNotifications().remove(toRemove);
        memberRepository.save(member);
    }

}
