import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (
  request,
  next
) => {

  const authService = inject(AuthService);

  const token = sessionStorage.getItem(
    'city_issues_token'
  );

  const isBackendRequest =
    request.url.startsWith(
      'http://localhost:8080/api/'
    );

  const isLoginRequest =
    request.url.includes('/api/auth/login');

  if (
    token &&
    isBackendRequest &&
    !isLoginRequest
  ) {

    const authenticatedRequest = request.clone({

      setHeaders: {
        Authorization: `Bearer ${token}`
      }

    });

    return next(authenticatedRequest).pipe(
      catchError((error: HttpErrorResponse) => {
        // Expired or revoked session: send the employee back to login
        if (error.status === 401) {
          authService.logout();
        }
        return throwError(() => error);
      })
    );
  }

  return next(request);
};