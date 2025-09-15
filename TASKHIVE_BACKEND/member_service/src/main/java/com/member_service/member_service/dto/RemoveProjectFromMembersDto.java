package com.member_service.member_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class RemoveProjectFromMembersDto {
    private List<String> members;
    private Long projectId;
}

