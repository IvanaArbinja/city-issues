package com.cityissues.repository;

import com.cityissues.entity.IssueHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IssueHistoryRepository
        extends JpaRepository<IssueHistory, Long> {

    List<IssueHistory> findByIssueIdOrderByChangedAtDesc(Long issueId);

}