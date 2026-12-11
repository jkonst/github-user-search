# Github User Search

_Angular app that enables search in Github Users_

- search for users and see a paginated list of results
- navigate through the next and previous pages of the paginated results
- see the total count of search results
- see notable information for each search result, such as the description, follower count, profile pictures, etc.
- select a search result and be taken to the applicable page on github.com

It uses the public, unauthenticated [GitHub REST API](https://docs.github.com/en/rest/search/search#search-users),
so it is subject to GitHub's rate limit for anonymous requests. When the limit is hit the app shows a
"rate limit exceeded" page.

## Run

You can run the latest version of the app on [Firebase](https://github-user-search-d6557.web.app/)

## Tech stack

- Angular 22 (standalone components, zone.js change detection) built with the `@angular/build` application builder
- Angular Material 22 (`deeppurple-amber` prebuilt theme) and Bootstrap 5 CSS
- Vitest for unit tests, Playwright for end-to-end tests, ESLint (angular-eslint) and Prettier

## Prerequisites

- Node.js 26 (see [`.nvmrc`](.nvmrc); with nvm run `nvm use`)
- npm 11 (ships with Node 26)

## Setup

```bash
npm ci
```

`npm ci` also installs the husky Git hooks. The pre-commit hook runs `ng lint` and `prettier --check .`.

## Development server

```bash
npm start
```

Then open `http://localhost:4200/`. The app reloads when you change a source file.

## Commands

| Task                    | Command                     |
| ----------------------- | --------------------------- |
| Dev server              | `npm start`                 |
| Production build        | `npm run build`             |
| Unit tests (Vitest)     | `npm test -- --watch=false` |
| End-to-end (Playwright) | `npm run e2e`               |
| Lint (ESLint)           | `npm run lint`              |
| Check formatting        | `npm run format:check`      |
| Fix formatting          | `npm run format`            |

### End-to-end tests

`npm run e2e` (`ng e2e`) starts a dev server on port 4201 and runs the Playwright suite in `e2e/`
headless. All calls to `api.github.com` are mocked (`e2e/github-mock.ts`), so the tests never touch the
real API or its rate limit. The first time, install the browser with:

```bash
npx playwright install chromium
```

## Build output and deployment

`npm run build` writes the production build to **`dist/github-user-search/browser`** (the Angular
application builder adds the `browser/` subfolder). Older builds went to `dist/github-user-search`, so if
you redeploy to Firebase Hosting set `"public": "dist/github-user-search/browser"` in `firebase.json`
(which is git-ignored here), together with the usual SPA rewrite of `**` to `/index.html`.
