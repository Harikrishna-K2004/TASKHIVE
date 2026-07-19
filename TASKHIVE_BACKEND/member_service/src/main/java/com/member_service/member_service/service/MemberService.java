package com.member_service.member_service.service;

import com.member_service.member_service.dto.ProjectDto;
import com.member_service.member_service.dto.UserDto;
import com.member_service.member_service.entity.Member;

import java.util.List;

public interface MemberService {
    Member addNewMember(UserDto dto) ;
    Member getMemberByEmail(String email) ;
    List<Member> getAllMembers() ;
    void deleteMemberByEmail(String email) ;
    List<ProjectDto> getProjectsForMember(String email) ;
    void addProject(String memberEmail , Long projectId) ;
    void removeProject(String memberEmail , Long projectId) ;
    void notifyMembers(List<String> receivers, String subject, String message) ;
    List<String> getCurrentSkills(String email) ;
    Member addSkills(String memberEmail , List<String> skills) ;
    void clearAllNotification(String email) ;
    void clearNotificationById(String email , Long id) ;
}
