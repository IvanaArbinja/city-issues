package com.cityissues.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class IssueHistoryResponse {

    private Long id;

    private String previousStatus;

    private String newStatus;

    private LocalDateTime changedAt;

}