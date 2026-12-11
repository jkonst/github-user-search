import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { UserProfileService } from '../user-profile/user-profile.service';
import { findCurrentPageIdx, parseLinkHeader, UserSearchService } from './user-search.service';
import { linkHeader, searchBody } from '../../../../testing/github-fixtures';

const SEARCH = 'https://api.github.com/search/users';

describe('parseLinkHeader', () => {
  it('maps every rel to its URL', () => {
    const links = parseLinkHeader(linkHeader('octo', { prev: 1, next: 3, first: 1, last: 9 }));
    expect(links).toEqual({
      prev: `${SEARCH}?q=octo&per_page=3&page=1`,
      next: `${SEARCH}?q=octo&per_page=3&page=3`,
      first: `${SEARCH}?q=octo&per_page=3&page=1`,
      last: `${SEARCH}?q=octo&per_page=3&page=9`,
    });
  });

  it('returns an empty map for a missing or empty header', () => {
    expect(parseLinkHeader(null)).toEqual({});
    expect(parseLinkHeader('')).toEqual({});
  });

  it('keeps URLs containing commas and encoded characters intact', () => {
    const header = `<${SEARCH}?q=a%2Cb%20c&per_page=3&page=2>; rel="next", <${SEARCH}?q=a%2Cb%20c&per_page=3&page=4>; rel="last"`;
    expect(parseLinkHeader(header).next).toBe(`${SEARCH}?q=a%2Cb%20c&per_page=3&page=2`);
    expect(parseLinkHeader(header).last).toBe(`${SEARCH}?q=a%2Cb%20c&per_page=3&page=4`);
  });
});

describe('findCurrentPageIdx', () => {
  const links = (rels: Parameters<typeof linkHeader>[1]) =>
    parseLinkHeader(linkHeader('octo', rels));

  it('is 1 when there are no links (single page)', () => {
    expect(findCurrentPageIdx({})).toBe(1);
  });

  it('is next - 1 on the first and middle pages', () => {
    expect(findCurrentPageIdx(links({ next: 2, last: 5 }))).toBe(1);
    expect(findCurrentPageIdx(links({ prev: 2, next: 4, first: 1, last: 5 }))).toBe(3);
  });

  it('is prev + 1 on the last page', () => {
    expect(findCurrentPageIdx(links({ prev: 4, first: 1 }))).toBe(5);
  });

  it('does not depend on query parameter order', () => {
    expect(findCurrentPageIdx({ next: `${SEARCH}?page=7&q=octo&per_page=3` })).toBe(6);
  });
});

describe('UserSearchService', () => {
  let service: UserSearchService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserSearchService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  const current = () => firstValueFrom(service.pageResult$);

  it('URL-encodes the search term', () => {
    service.search('john doe&type:org');
    const req = httpMock.expectOne(() => true);
    expect(req.request.url).toBe(`${SEARCH}?q=john%20doe%26type%3Aorg&per_page=3&page=1`);
    req.flush(searchBody([]));
  });

  it('publishes users, total count and page index from the response', async () => {
    service.search('octo', 2);
    httpMock.expectOne(`${SEARCH}?q=octo&per_page=3&page=2`).flush(searchBody(['a', 'b', 'c'], 9), {
      headers: { Link: linkHeader('octo', { prev: 1, next: 3, first: 1, last: 3 }) },
    });

    expect(await current()).toEqual({
      users: [{ login: 'a' }, { login: 'b' }, { login: 'c' }],
      totalResults: 9,
      searchTerm: 'octo',
      index: 2,
    });
  });

  it('serves a repeated page from the cache without a new request', async () => {
    service.search('octo', 1);
    httpMock.expectOne(`${SEARCH}?q=octo&per_page=3&page=1`).flush(searchBody(['a', 'b', 'c'], 6), {
      headers: { Link: linkHeader('octo', { next: 2, last: 2 }) },
    });
    service.search('octo', 2);
    httpMock.expectOne(`${SEARCH}?q=octo&per_page=3&page=2`).flush(searchBody(['d', 'e', 'f'], 6), {
      headers: { Link: linkHeader('octo', { prev: 1, first: 1 }) },
    });

    service.search('octo', 1);
    httpMock.expectNone(() => true);
    const page1 = await current();
    expect(page1.index).toBe(1);
    expect(page1.users.map((u) => u.login)).toEqual(['a', 'b', 'c']);
  });

  it('clears the results and profile caches when the term changes', () => {
    const clearProfiles = vi.spyOn(TestBed.inject(UserProfileService), 'clearCache');
    service.search('octo');
    httpMock.expectOne(`${SEARCH}?q=octo&per_page=3&page=1`).flush(searchBody(['a']));
    clearProfiles.mockClear();

    // a term that is a prefix-extension of a cached one is still a different term
    service.search('octocat');
    httpMock.expectOne(`${SEARCH}?q=octocat&per_page=3&page=1`).flush(searchBody(['b']));
    expect(clearProfiles).toHaveBeenCalledTimes(1);

    // the old term's page is no longer cached
    service.search('octo');
    httpMock.expectOne(`${SEARCH}?q=octo&per_page=3&page=1`).flush(searchBody(['a']));
  });

  it('init() resets the results and the cache', async () => {
    service.search('octo');
    httpMock.expectOne(() => true).flush(searchBody(['a']));
    service.init();
    expect(await current()).toEqual({ users: [], searchTerm: '', totalResults: 0, index: 0 });

    service.search('octo');
    httpMock.expectOne(`${SEARCH}?q=octo&per_page=3&page=1`).flush(searchBody(['a']));
  });
});
