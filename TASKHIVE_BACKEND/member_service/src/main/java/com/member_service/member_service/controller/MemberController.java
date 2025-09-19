package com.member_service.member_service.controller;


import com.member_service.member_service.dto.*;
import com.member_service.member_service.entity.Member;
import com.member_service.member_service.service.MemberService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/member")
public class MemberController {


    @Autowired
    private MemberService memberService ;

    @PostMapping
    public ResponseEntity<Member> addNewMember(@RequestBody UserDto dto){
        Member newMember = memberService.addNewMember(dto) ;
        return new ResponseEntity<>(newMember, HttpStatus.CREATED);
    }

    @PostMapping("/email")
    public ResponseEntity<Member> getMemberByEmail(@RequestBody EmailRequestDto email){
        Member member = memberService.getMemberByEmail(email.getEmail()) ;
        return new ResponseEntity<>(member, HttpStatus.OK);
    }

    @DeleteMapping
    public ResponseEntity<String> deleteMemberByEmail(@RequestBody EmailRequestDto email){
        memberService.deleteMemberByEmail(email.getEmail());
        return new ResponseEntity<>("User with Email : " + email + " deleted successfully!", HttpStatus.OK) ;
    }

    @PostMapping("/member-projects-by-ids")
    public ResponseEntity<List<ProjectDto>> getAllMemberProjectsByProjectIds(@RequestBody EmailRequestDto requestDto){
        List<ProjectDto> projects = memberService.getProjectsForMember(requestDto.getEmail()) ;
        return new ResponseEntity<>(projects , HttpStatus.OK) ;
    }

    @PostMapping("/add-project")
    public void addProject(@RequestBody AddMemberDto dto){
        memberService.addProject(dto.getMemberEmail(), dto.getProjectId());
    }

    @PostMapping("/remove-project")
    public void removeProject(@RequestBody AddMemberDto dto){
        memberService.removeProject(dto.getMemberEmail(), dto.getProjectId());
    }

    @PostMapping("/send-notification")
    public ResponseEntity<?> notifyMembers(@RequestBody NotificationRequestDto dto){
        memberService.notifyMembers(dto.getReceivers(), dto.getSubject(), dto.getMessage());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/get-current-skills")
    public ResponseEntity<List<String>> getCurrentSkills(@RequestBody EmailRequestDto request){
        List<String> skills = memberService.getCurrentSkills(request.getEmail()) ;
        return new ResponseEntity<>(skills , HttpStatus.OK) ;
    }

    @PostMapping("/update-skills")
    public ResponseEntity<Member> addSkills(@RequestBody SkillsDto skills){
        Member member = memberService.addSkills(skills.getMemberEmail(), skills.getSkills()) ;
        return new ResponseEntity<>(member , HttpStatus.OK) ;
    }

    @PostMapping("/get-all-members")
    public ResponseEntity<List<Member>> getAllMembers(){
        List<Member> members = memberService.getAllMembers();
        return new ResponseEntity<>(members , HttpStatus.OK) ;
    }

    @PostMapping("/remove-project-from-members")
    public ResponseEntity<Void> removeProjectFromMembers(@RequestBody RemoveProjectFromMembersDto dto) {
        for (String memberEmail : dto.getMembers()) {
            memberService.removeProject(memberEmail, dto.getProjectId());
        }
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear-all-notification")
    public ResponseEntity<String> deleteNotification(@RequestBody EmailRequestDto request){
        memberService.clearAllNotification(request.getEmail());
        return new ResponseEntity<>("Cleared All Notification" , HttpStatus.OK) ;
    }

    @DeleteMapping("/clear-notification")
    public ResponseEntity<String> deleteNotificationById(@RequestBody DeleteNotificationDto request){
        memberService.clearNotificationById(request.getEmail() , request.getId());
        return new ResponseEntity<>("Cleared Notification" , HttpStatus.OK) ;
    }
}
