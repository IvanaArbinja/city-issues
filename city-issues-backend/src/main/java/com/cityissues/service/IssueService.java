package com.cityissues.service;

import com.cityissues.dto.IssueCreateRequest;
import com.cityissues.dto.IssueResponse;
import com.cityissues.dto.IssueStatusUpdateRequest;
import com.cityissues.entity.Issue;
import com.cityissues.mapper.IssueMapper;
import com.cityissues.repository.IssueRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IssueService {

    private final IssueRepository issueRepository;
    private final IssueMapper issueMapper;

    public IssueService(
            IssueRepository issueRepository,
            IssueMapper issueMapper
    ) {
        this.issueRepository = issueRepository;
        this.issueMapper = issueMapper;
    }

    public List<IssueResponse> getAllIssues() {
        return issueRepository.findAll()
                .stream()
                .map(issueMapper::toResponse)
                .toList();
    }

    public IssueResponse getIssueById(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        return issueMapper.toResponse(issue);
    }

    public IssueResponse createIssue(IssueCreateRequest request) {

        Issue issue = Issue.builder()
                .reporterName(request.getReporterName())
                .reporterEmail(request.getReporterEmail())
                .title(request.getTitle())
                .description(request.getDescription())
                .address(request.getAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .status("REPORTED")
                .build();

        return issueMapper.toResponse(issueRepository.save(issue));
    }

    public IssueResponse updateStatus(
            Long id,
            IssueStatusUpdateRequest request
    ) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        String status = request.getStatus().toUpperCase();

        if (!status.equals("REPORTED")
                && !status.equals("IN_PROGRESS")
                && !status.equals("RESOLVED")) {
            throw new IllegalArgumentException("Invalid issue status");
        }

        issue.setStatus(status);

        return issueMapper.toResponse(issueRepository.save(issue));
    }
}