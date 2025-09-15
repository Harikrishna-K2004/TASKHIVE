package com.member_service.member_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AddMemberDto {
    private String managerEmail ;
    private String memberEmail ;
    private Long projectId ;
}
