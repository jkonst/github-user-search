import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { PageResult } from '../../models/pageResults';
import { GitHubUser } from '../../models/user';
import { UserProfileService } from '../user-profile/user-profile.service';

export const PAGE_SIZE = 3;
const SEARCH_URL = 'https://api.github.com/search/users';

interface SearchUsersResponse {
  total_count: number;
  items: { login: string }[];
}

export type LinkRels = Partial<Record<'next' | 'prev' | 'first' | 'last', string>> &
  Record<string, string>;

const emptyResult = (): PageResult => ({ users: [], searchTerm: '', totalResults: 0, index: 0 });

/** Parses a GitHub `Link` header into a `rel -> url` map. */
export function parseLinkHeader(header: string | null | undefined): LinkRels {
  const links: LinkRels = {};
  if (!header) {
    return links;
  }
  for (const part of header.split(',')) {
    const match = /<([^>]*)>\s*;\s*rel="([^"]+)"/.exec(part);
    if (match) {
      links[match[2]] = match[1];
    }
  }
  return links;
}

/** Derives the 1-based current page from the `next`/`prev` links. Defaults to 1. */
export function findCurrentPageIdx(links: LinkRels): number {
  const pageOf = (url: string) => Number(new URL(url).searchParams.get('page'));
  if (links.next) {
    return pageOf(links.next) - 1;
  }
  if (links.prev) {
    return pageOf(links.prev) + 1;
  }
  return 1;
}

@Injectable({ providedIn: 'root' })
export class UserSearchService {
  private readonly http = inject(HttpClient);
  private readonly userProfileService = inject(UserProfileService);

  private readonly pageResultSubject = new BehaviorSubject<PageResult>(emptyResult());
  readonly pageResult$: Observable<PageResult> = this.pageResultSubject.asObservable();

  private resultsCache: Record<string, PageResult> = {};

  init(): void {
    this.clearCache();
    this.pageResultSubject.next(emptyResult());
  }

  search(term: string, page = 1): void {
    const url = this.buildUrl(term, page);
    if (this.existsInCache(term, url)) {
      this.pageResultSubject.next(this.resultsCache[url]);
    } else {
      this.makeRequest(term, url);
    }
  }

  buildUrl(term: string, page: number): string {
    return `${SEARCH_URL}?q=${encodeURIComponent(term)}&per_page=${PAGE_SIZE}&page=${page}`;
  }

  private existsInCache(term: string, url: string): boolean {
    // clear caches when searching a different term
    if (!this.resultsCache[url] && !this.cacheContainsTerm(term)) {
      this.clearCache();
      this.userProfileService.clearCache();
    }
    return !!this.resultsCache[url];
  }

  private cacheContainsTerm(term: string): boolean {
    const searchParam = `?q=${encodeURIComponent(term)}&`;
    return Object.keys(this.resultsCache).some((k) => k.includes(searchParam));
  }

  private makeRequest(term: string, url: string): void {
    this.http
      .get<SearchUsersResponse>(url, { observe: 'response' })
      .pipe(
        map((res): PageResult => {
          const body = res.body ?? { total_count: 0, items: [] };
          const links =
            body.total_count > 0 ? parseLinkHeader(res.headers.get('Link')) : ({} as LinkRels);
          return {
            users: body.items.map((i): GitHubUser => ({ login: i.login })),
            totalResults: body.total_count,
            searchTerm: term,
            index: findCurrentPageIdx(links),
          };
        }),
      )
      .subscribe({
        next: (pr) => {
          this.pageResultSubject.next(pr);
          this.resultsCache = { ...this.resultsCache, [url]: pr };
        },
        error: () => undefined, // logged and handled (rate limit) by the interceptor
      });
  }

  private clearCache(): void {
    this.resultsCache = {};
  }
}
