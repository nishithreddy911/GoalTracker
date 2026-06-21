import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 401) {
        if (!req.url.includes('/auth/')) {
          auth.logout();
          message = 'Session expired. Please login again.';
        } else {
          message = error.error?.message || 'Invalid credentials';
        }
      } else if (error.status === 400) {
        message = error.error?.message || 'Bad request';
      } else if (error.status === 404) {
        message = error.error?.message || 'Resource not found';
      } else if (error.status === 0) {
        message = 'Server is unreachable. Please check your connection.';
      }

      snackBar.open(message, 'Dismiss', {
        duration: 5000,
        panelClass: ['snackbar-error']
      });

      return throwError(() => error);
    })
  );
};
