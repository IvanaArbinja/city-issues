package com.cityissues.mapper;

import com.cityissues.dto.IssueResponse;
import com.cityissues.entity.Issue;
import org.springframework.stereotype.Component;

@Component
public class IssueMapper {

    public IssueResponse toResponse(Issue issue) {
        return IssueResponse.builder()
                .id(issue.getId())
                .reporterName(issue.getReporterName())
                .reporterEmail(issue.getReporterEmail())
                .title(issue.getTitle())
                .description(issue.getDescription())
                .address(issue.getAddress())
                .latitude(issue.getLatitude())
                .longitude(issue.getLongitude())
                .status(issue.getStatus())
                .createdAt(issue.getCreatedAt())
                .updatedAt(issue.getUpdatedAt())
                .build();
    }
}