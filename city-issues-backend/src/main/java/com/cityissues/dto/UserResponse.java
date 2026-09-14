package com.cityissues.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UserResponse {

    private Long id;

    private String firstName;
    private String lastName;
    private String email;

    private Long roleId;
    private String roleName;

    private Boolean active;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}