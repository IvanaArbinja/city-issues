package com.cityissues.controller;

import com.cityissues.dto.IssueCreateRequest;
import com.cityissues.dto.IssueHistoryResponse;
import com.cityissues.dto.IssueResponse;
import com.cityissues.dto.IssueStatusUpdateRequest;

import com.cityissues.service.IssueService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.CacheControl;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "http://localhost:4200")
public class IssueController {

    private final IssueService issueService;

    public IssueController(
            IssueService issueService
    ) {
        this.issueService = issueService;
    }


    // GET ALL ISSUES

    @GetMapping
    public ResponseEntity<List<IssueResponse>> getAllIssues() {

        return ResponseEntity.ok(
                issueService.getAllIssues()
        );
    }


    // GET ISSUE BY ID

    @GetMapping("/{id}")
    public ResponseEntity<IssueResponse> getIssueById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                issueService.getIssueById(id)
        );
    }


    // CREATE ISSUE

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<IssueResponse> createIssue(
            @Valid @RequestBody IssueCreateRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        issueService.createIssue(request)
                );
    }


    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IssueResponse> createIssueWithPhoto(
            @Valid @RequestPart("issue") IssueCreateRequest request,
            @RequestPart("photo") MultipartFile photo
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(issueService.createIssue(request, photo));
    }

    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> getPhoto(@PathVariable Long id) {
        return issueService.getPhoto(id)
                .map(photo -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(photo.getContentType()))
                        .cacheControl(CacheControl.noStore())
                        .body(photo.getContent()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // UPDATE ISSUE STATUS

    @PutMapping("/{id}/status")
    public ResponseEntity<IssueResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody IssueStatusUpdateRequest request
    ) {

        return ResponseEntity.ok(
                issueService.updateStatus(
                        id,
                        request
                )
        );
    }


    // GET ISSUE HISTORY

    @GetMapping("/{id}/history")
    public ResponseEntity<List<IssueHistoryResponse>> getHistory(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                issueService.getHistory(id)
        );
    }
}