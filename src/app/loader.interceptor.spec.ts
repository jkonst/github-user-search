import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LOADER_DELAY_MS, loaderInterceptor } from './loader.interceptor';
import { LoaderService } from './shared/loader/loader.service';

describe('loaderInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let router: Router;
  let loading: boolean[];

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([loaderInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    loading = [];
    TestBed.inject(LoaderService).isLoading.subscribe((v) => loading.push(v));
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  it('shows the loader and hides it after the artificial delay', () => {
    http.get('/x').subscribe();
    expect(loading).toEqual([true]);
    httpMock.expectOne('/x').flush({});
    vi.advanceTimersByTime(LOADER_DELAY_MS - 1);
    expect(loading).toEqual([true]);
    vi.advanceTimersByTime(1);
    expect(loading).toEqual([true, false]);
  });

  it.each([403, 429])(
    'redirects to /rate-exceeded on %i with x-ratelimit-remaining: 0',
    (status) => {
      http.get('/x').subscribe({ error: () => undefined });
      httpMock
        .expectOne('/x')
        .flush(null, { status, statusText: '', headers: { 'x-ratelimit-remaining': '0' } });
      expect(router.navigate).toHaveBeenCalledWith(['/rate-exceeded']);
      expect(loading).toEqual([true, false]);
    },
  );

  it('does not redirect on a 403 that is not a rate limit', () => {
    http.get('/x').subscribe({ error: () => undefined });
    httpMock
      .expectOne('/x')
      .flush(null, { status: 403, statusText: '', headers: { 'x-ratelimit-remaining': '42' } });
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
