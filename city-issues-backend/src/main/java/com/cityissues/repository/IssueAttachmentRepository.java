package com.cityissues.repository;

import com.cityissues.entity.IssueAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IssueAttachmentRepository
        extends JpaRepository<IssueAttachment, Long> {

    Optional<IssueAttachment> findFirstByIssueIdAndContentTypeIsNotNullOrderByIdDesc(Long issueId);

    List<IssueAttachment> findByIssueId(Long issueId);
}