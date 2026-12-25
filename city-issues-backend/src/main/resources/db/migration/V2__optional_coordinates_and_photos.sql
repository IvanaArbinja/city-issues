ALTER TABLE issues ALTER COLUMN latitude DROP NOT NULL;
ALTER TABLE issues ALTER COLUMN longitude DROP NOT NULL;

ALTER TABLE issue_attachments ADD COLUMN IF NOT EXISTS content_type varchar(30);
ALTER TABLE issue_attachments ADD COLUMN IF NOT EXISTS content bytea;

CREATE INDEX IF NOT EXISTS issue_attachments_issue_id_idx ON issue_attachments (issue_id);
CREATE INDEX IF NOT EXISTS issue_history_issue_changed_idx ON issue_history (issue_id, changed_at DESC);
