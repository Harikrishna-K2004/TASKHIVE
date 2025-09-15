package com.manager_service.manager_service.dto;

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
