export interface Issue {
  id: number;
  reporterName: string;
  reporterEmail?: string;
  title: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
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
  latitude: number;
  longitude: number;
}

export interface IssueStatusUpdateRequest {
  status: string;
}