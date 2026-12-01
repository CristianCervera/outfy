import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API } from './api';
import { AuthService } from './auth.service';
import { lang, t } from './i18n/i18n';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const isApi = req.url.startsWith(API);
  // The API answers in the language the user picked (errors, reasons, weather…).
  const headers: Record<string, string> = { 'Accept-Language': lang() };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const authed = isApi ? req.clone({ setHeaders: headers }) : req;

  return next(authed).pipe(
    catchError((error: unknown) => {
      const isAuthCall =
        req.url.startsWith(`${API}/auth/login`) || req.url.startsWith(`${API}/auth/register`);
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isApi &&
        !isAuthCall &&
        token
      ) {
        auth.clear();
        void router.navigate(['/login'], { queryParams: { expired: 1 } });
      }
      return throwError(() => error);
    }),
  );
};

/** Turns any HTTP error into a message for the user. */
export function errorMessage(error: unknown, fallback = t('common.unexpected')): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return t('common.offline');
    const msg = (error.error as { message?: string | string[] } | null)?.message;
    if (Array.isArray(msg)) return msg.join('. ');
    if (typeof msg === 'string') return msg;
  }
  return fallback;
}
