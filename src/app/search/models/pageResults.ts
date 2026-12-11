import { GitHubUser } from './user';

export interface PageResult {
  users: GitHubUser[];
  searchTerm: string;
  totalResults: number;
  /** 1-based index of the current page. */
  index: number;
}
