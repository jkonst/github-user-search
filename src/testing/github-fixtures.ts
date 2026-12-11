/** Shared GitHub API fixtures for unit tests. */
export const linkHeader = (
  term: string,
  rels: Partial<Record<'next' | 'prev' | 'first' | 'last', number>>,
) =>
  Object.entries(rels)
    .map(
      ([rel, page]) =>
        `<https://api.github.com/search/users?q=${encodeURIComponent(term)}&per_page=3&page=${page}>; rel="${rel}"`,
    )
    .join(', ');

export const searchBody = (logins: string[], total = logins.length) => ({
  total_count: total,
  incomplete_results: false,
  items: logins.map((login) => ({ login })),
});

export const userBody = (login: string) => ({
  login,
  avatar_url: `https://avatars.example.test/${login}.png`,
  html_url: `https://github.com/${login}`,
  name: `${login} name`,
  company: null,
  location: 'Athens',
  followers: 10,
  following: 2,
  blog: '',
  bio: '',
  public_repos: 5,
});
