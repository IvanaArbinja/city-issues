export interface Issue {
  id: number;
  reporterName: string;
  reporterEmail?: string;
  title: string;
  description: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface IssueCreateRequest {
  reporterName: string;
  reporterEmail?: string;
  title: string;
  description: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface IssueStatusUpdateRequest {
  status: string;
}

export interface IssueHistory {
  id: number;
  previousStatus: string | null;
  newStatus: string;
  changedAt: string;
}