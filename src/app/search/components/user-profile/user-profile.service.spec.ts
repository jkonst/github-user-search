import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { UserProfileService } from './user-profile.service';
import { userBody } from '../../../../testing/github-fixtures';

describe('UserProfileService', () => {
  let service: UserProfileService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserProfileService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('maps the API response and caches it per login', async () => {
    const first = firstValueFrom(service.fetchProfile('octocat'));
    httpMock.expectOne('https://api.github.com/users/octocat').flush(userBody('octocat'));
    const profile = await first;
    expect(profile).toMatchObject({
      login: 'octocat',
      htmlUrl: 'https://github.com/octocat',
      avatarUrl: 'https://avatars.example.test/octocat.png',
      repos: 5,
    });

    expect(await firstValueFrom(service.fetchProfile('octocat'))).toEqual(profile);
    httpMock.expectNone(() => true);

    service.clearCache();
    service.fetchProfile('octocat').subscribe();
    httpMock.expectOne('https://api.github.com/users/octocat').flush(userBody('octocat'));
  });
});
