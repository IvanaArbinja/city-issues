package com.cityissues.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IssueStatusUpdateRequest {

    @NotBlank
    private String status;
}