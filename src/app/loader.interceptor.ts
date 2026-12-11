import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, delay, finalize, throwError } from 'rxjs';
import { LoaderService } from './shared/loader/loader.service';

/** Artificial delay so the loader is visible even on fast responses. */
export const LOADER_DELAY_MS = 2000;

/**
 * GitHub signals a rate limit with 403 (primary limit) or 429 and
 * `x-ratelimit-remaining: 0`. `statusText` is empty over HTTP/2, so it is not used.
 */
export function isRateLimitError(err: unknown): boolean {
  return (
    err instanceof HttpErrorResponse &&
    (err.status === 403 || err.status === 429) &&
    err.headers.get('x-ratelimit-remaining') === '0'
  );
}

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const loaderService = inject(LoaderService);

  loaderService.show();
  return next(req).pipe(
    catchError((err: unknown) => {
      console.error(err);
      if (isRateLimitError(err)) {
        router.navigate(['/rate-exceeded']);
      }
      return throwError(() => err);
    }),
    delay(LOADER_DELAY_MS),
    finalize(() => loaderService.hide()),
  );
};
