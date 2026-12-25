import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly loginUrl =
    'http://localhost:8080/api/auth/login';

  login(request: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      this.loginUrl,
      request
    ).pipe(
      tap(response => {

        sessionStorage.setItem(
          'city_issues_token',
          response.token
        );

        sessionStorage.setItem(
          'city_issues_email',
          response.email
        );

        sessionStorage.setItem(
          'city_issues_role',
          response.role
        );

      })
    );
  }

  getToken(): string | null {
    return sessionStorage.getItem('city_issues_token');
  }

  getRole(): string | null {
    return sessionStorage.getItem('city_issues_role');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {

    sessionStorage.removeItem('city_issues_token');
    sessionStorage.removeItem('city_issues_email');
    sessionStorage.removeItem('city_issues_role');

    this.router.navigate(['/login']);
  }
}