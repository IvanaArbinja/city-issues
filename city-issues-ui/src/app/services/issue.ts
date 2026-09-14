import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Issue,
  IssueCreateRequest,
  IssueStatusUpdateRequest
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

  create(request: IssueCreateRequest): Observable<Issue> {
    return this.http.post<Issue>(this.apiUrl, request);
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
}