package com.cityissues.service;

import com.cityissues.dto.IssueCreateRequest;
import com.cityissues.dto.IssueHistoryResponse;
import com.cityissues.dto.IssueResponse;
import com.cityissues.dto.IssueStatusUpdateRequest;

import com.cityissues.entity.Issue;
import com.cityissues.entity.IssueHistory;

import com.cityissues.mapper.IssueMapper;

import com.cityissues.repository.IssueHistoryRepository;
import com.cityissues.repository.IssueRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cityissues.entity.IssueAttachment;
import com.cityissues.repository.IssueAttachmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import javax.imageio.ImageIO;
import java.io.IOException;
import java.util.Locale;
import java.util.Optional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class IssueService {

    private final IssueRepository issueRepository;
    private final IssueHistoryRepository issueHistoryRepository;
    private final IssueMapper issueMapper;
    private final IssueAttachmentRepository attachmentRepository;

    public IssueService(
            IssueRepository issueRepository,
            IssueHistoryRepository issueHistoryRepository,
            IssueAttachmentRepository attachmentRepository,
            IssueMapper issueMapper
    ) {
        this.issueRepository = issueRepository;
        this.issueHistoryRepository = issueHistoryRepository;
        this.issueMapper = issueMapper;
        this.attachmentRepository = attachmentRepository;
    }


    // GET ALL ISSUES

    @Transactional(readOnly = true)
    public List<IssueResponse> getAllIssues() {

        return issueRepository.findAll()
                .stream()
                .map(issueMapper::toResponse)
                .toList();
    }


    // GET ISSUE BY ID

    @Transactional(readOnly = true)
    public IssueResponse getIssueById(Long id) {

        Issue issue = issueRepository.findById(id)
                .orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                "Issue not found with id: " + id
                        )
                );

        return issueMapper.toResponse(issue);
    }


    // CREATE ISSUE

    @Transactional
    public IssueResponse createIssue(
            IssueCreateRequest request
    ) {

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


        // 1. Save issue

        Issue savedIssue = issueRepository.save(issue);


        // 2. Create initial history

        IssueHistory history = IssueHistory.builder()
                .issue(savedIssue)
                .previousStatus(null)
                .newStatus("REPORTED")
                .changedAt(LocalDateTime.now())
                .build();

        issueHistoryRepository.save(history);


        // 3. Return response

        return issueMapper.toResponse(savedIssue);
    }


    @Transactional
    public IssueResponse createIssue(IssueCreateRequest request, MultipartFile photo) {
        if (photo.isEmpty() || photo.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Photo must be at most 5 MB");
        }

        try (var stream = ImageIO.createImageInputStream(photo.getInputStream())) {
            if (stream == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid photo");
            }
            var readers = ImageIO.getImageReaders(stream);
            if (!readers.hasNext()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid photo");
            }
            var reader = readers.next();
            String format;
            try {
                reader.setInput(stream, true, true);
                format = reader.getFormatName().toLowerCase(Locale.ROOT);
                if ((!format.equals("jpeg") && !format.equals("png"))
                        || (long) reader.getWidth(0) * reader.getHeight(0) > 20_000_000) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported photo format or dimensions");
                }
                reader.read(0);
            } finally {
                reader.dispose();
            }

            IssueResponse issue = createIssue(request);
            attachmentRepository.save(IssueAttachment.builder()
                    .issue(issueRepository.getReferenceById(issue.getId()))
                    .fileName(format.equals("jpeg") ? "photo.jpg" : "photo.png")
                    .filePath("database")
                    .contentType("image/" + format)
                    .content(photo.getBytes())
                    .build());
            return issue;
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid photo", e);
        }
    }

    @Transactional(readOnly = true)
    public Optional<IssueAttachment> getPhoto(Long id) {
        return attachmentRepository.findFirstByIssueIdAndContentTypeIsNotNullOrderByIdDesc(id);
    }

    // UPDATE ISSUE STATUS

    @Transactional
    public IssueResponse updateStatus(
            Long id,
            IssueStatusUpdateRequest request
    ) {

        Issue issue = issueRepository.findForStatusUpdate(id)
                .orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                "Issue not found with id: " + id
                        )
                );


        // 1. Read and validate new status

        String status = request.getStatus().toUpperCase(Locale.ROOT);

        if (!status.equals("REPORTED")
                && !status.equals("IN_PROGRESS")
                && !status.equals("RESOLVED")) {

            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid issue status"
            );
        }


        // 2. Remember previous status

        String previousStatus = issue.getStatus();


        // 3. Avoid duplicate history

        if (previousStatus.equals(status)) {

            return issueMapper.toResponse(issue);
        }


        // 4. Update issue

        issue.setStatus(status);

        Issue updatedIssue = issueRepository.saveAndFlush(issue);


        // 5. Save status change in history

        IssueHistory history = IssueHistory.builder()
                .issue(updatedIssue)
                .previousStatus(previousStatus)
                .newStatus(status)
                .changedAt(LocalDateTime.now())
                .build();

        issueHistoryRepository.save(history);


        // 6. Return updated issue

        return issueMapper.toResponse(updatedIssue);
    }


    // GET ISSUE HISTORY

    @Transactional(readOnly = true)
    public List<IssueHistoryResponse> getHistory(
            Long issueId
    ) {

        // Check whether issue exists

        if (!issueRepository.existsById(issueId)) {

            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Issue not found with id: " + issueId
            );
        }


        // Fetch history and convert entities to DTOs

        return issueHistoryRepository
                .findByIssueIdOrderByChangedAtDesc(issueId)
                .stream()
                .map(history ->

                        IssueHistoryResponse.builder()
                                .id(history.getId())
                                .previousStatus(
                                        history.getPreviousStatus()
                                )
                                .newStatus(
                                        history.getNewStatus()
                                )
                                .changedAt(
                                        history.getChangedAt()
                                )
                                .build()

                )
                .toList();
    }
}