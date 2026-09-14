package com.cityissues.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class IssueResponse {

    private Long id;

    private String reporterName;
    private String reporterEmail;

    private String title;
    private String description;

    private String address;

    private BigDecimal latitude;
    private BigDecimal longitude;

    private String status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}