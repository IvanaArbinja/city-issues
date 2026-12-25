import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Issue,
  IssueCreateRequest,
  IssueStatusUpdateRequest,
  IssueHistory
} from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  private readonly apiUrl = 'http://localhost:8080/api/issues';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Issue[]> {
    return this.http.get<Issue[]>(this.apiUrl);
  }

  getById(id: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.apiUrl}/${id}`);
  }

  create(request: IssueCreateRequest, photo?: File): Observable<Issue> {
    if (photo) {
      const body = new FormData();
      body.append('issue', new Blob([JSON.stringify(request)], { type: 'application/json' }));
      body.append('photo', photo);
      return this.http.post<Issue>(this.apiUrl, body);
    }
    return this.http.post<Issue>(this.apiUrl, request);
  }

  getPhoto(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/photo`, { responseType: 'blob' });
  }

  updateStatus(
    id: number,
    request: IssueStatusUpdateRequest
  ): Observable<Issue> {
    return this.http.put<Issue>(
      `${this.apiUrl}/${id}/status`,
      request
    );
  }

  getHistory(id: number): Observable<IssueHistory[]> {
  return this.http.get<IssueHistory[]>(
    `${this.apiUrl}/${id}/history`
  );
}
}