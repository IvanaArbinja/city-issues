package com.cityissues.controller;

import com.cityissues.dto.IssueCreateRequest;
import com.cityissues.dto.IssueResponse;
import com.cityissues.dto.IssueStatusUpdateRequest;
import com.cityissues.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "http://localhost:4200")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public ResponseEntity<List<IssueResponse>> getAllIssues() {
        return ResponseEntity.ok(issueService.getAllIssues());
    }

    @GetMapping("/{id}")
    public ResponseEntity<IssueResponse> getIssueById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(issueService.getIssueById(id));
    }

    @PostMapping
    public ResponseEntity<IssueResponse> createIssue(
            @Valid @RequestBody IssueCreateRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(issueService.createIssue(request));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<IssueResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody IssueStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(
                issueService.updateStatus(id, request)
        );
    }
}