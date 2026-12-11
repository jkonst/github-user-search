import { Page, Route } from '@playwright/test';

export const PAGE_SIZE = 3;

/** Fake user base, keyed by search term. */
export const USERS: Record<string, string[]> = {
  octo: ['octo-1', 'octo-2', 'octo-3', 'octo-4', 'octo-5', 'octo-6', 'octo-7'],
};

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-expose-headers': 'Link, X-RateLimit-Remaining',
};

function linkHeader(q: string, page: number, lastPage: number): string | undefined {
  if (lastPage <= 1) {
    return undefined;
  }
  const url = (p: number) =>
    `<https://api.github.com/search/users?q=${encodeURIComponent(q)}&per_page=${PAGE_SIZE}&page=${p}>`;
  const rels: string[] = [];
  if (page > 1) rels.push(`${url(page - 1)}; rel="prev"`, `${url(1)}; rel="first"`);
  if (page < lastPage) rels.push(`${url(page + 1)}; rel="next"`, `${url(lastPage)}; rel="last"`);
  return rels.join(', ');
}

/**
 * Mocks every request to api.github.com. Returns the list of request URLs seen, so tests can
 * assert on what was sent. Unknown API routes fail with 404 so nothing ever hits the real API.
 */
export async function mockGitHub(page: Page): Promise<string[]> {
  const seen: string[] = [];

  await page.route('https://api.github.com/**', (route: Route) => {
    seen.push(route.request().url());
    return route.fulfill({ status: 404, headers: CORS, json: { message: 'Not Found (mock)' } });
  });

  await page.route('https://api.github.com/search/users?**', (route: Route) => {
    const url = new URL(route.request().url());
    seen.push(url.toString());
    const q = url.searchParams.get('q') ?? '';
    const pageNo = Number(url.searchParams.get('page') ?? '1');

    if (q === 'ratelimited') {
      return route.fulfill({
        status: 403,
        headers: { ...CORS, 'x-ratelimit-remaining': '0' },
        json: { message: 'API rate limit exceeded (mock)' },
      });
    }

    const all = USERS[q] ?? [];
    const lastPage = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    const items = all
      .slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE)
      .map((login) => ({ login }));
    const link = linkHeader(q, pageNo, lastPage);
    return route.fulfill({
      status: 200,
      headers: { ...CORS, ...(link ? { link } : {}) },
      json: { total_count: all.length, incomplete_results: false, items },
    });
  });

  await page.route(/^https:\/\/api\.github\.com\/users\/[^/?]+$/, (route: Route) => {
    seen.push(route.request().url());
    const login = decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop()!);
    return route.fulfill({
      status: 200,
      headers: CORS,
      json: {
        login,
        avatar_url: '/assets/github.png',
        html_url: `https://github.com/${login}`,
        name: `Name of ${login}`,
        company: null,
        location: 'Athens',
        followers: 42,
        following: 7,
        blog: '',
        bio: '',
        public_repos: 12,
      },
    });
  });

  // The profile card links out to github.com: never leave the sandbox.
  await page.route('https://github.com/**', (route: Route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>github.com (mock)</h1>' }),
  );

  return seen;
}
