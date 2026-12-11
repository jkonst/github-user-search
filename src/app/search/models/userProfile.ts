import { GitHubUser } from './user';

export interface GitHubUserProfile extends GitHubUser {
  htmlUrl: string;
  avatarUrl: string;
  name: string | null;
  company: string | null;
  location: string | null;
  followers: number;
  following: number;
  blog: string | null;
  bio: string | null;
  repos: number;
}
