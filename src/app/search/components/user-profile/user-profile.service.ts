import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, share, take } from 'rxjs';
import { GitHubUserProfile } from '../../models/userProfile';

interface GitHubUserResponse {
  login: string;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  location: string | null;
  followers: number;
  following: number;
  blog: string | null;
  bio: string | null;
  public_repos: number;
}

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly http = inject(HttpClient);
  private profileCache: Record<string, Observable<GitHubUserProfile>> = {};

  fetchProfile(login: string): Observable<GitHubUserProfile> {
    const url = `https://api.github.com/users/${encodeURIComponent(login)}`;
    return this.profileCache[url] ?? this.makeRequest(url);
  }

  clearCache(): void {
    this.profileCache = {};
  }

  private makeRequest(url: string): Observable<GitHubUserProfile> {
    const profile$ = this.http.get<GitHubUserResponse>(url).pipe(
      map((body) => this.constructProfile(body)),
      share(),
    );
    profile$.pipe(take(1)).subscribe({
      next: (p) => (this.profileCache = { ...this.profileCache, [url]: of(p) }),
      error: () => undefined, // handled by the interceptor / subscribers
    });
    return profile$;
  }

  private constructProfile(body: GitHubUserResponse): GitHubUserProfile {
    return {
      login: body.login,
      avatarUrl: body.avatar_url,
      htmlUrl: body.html_url,
      name: body.name,
      company: body.company,
      location: body.location,
      followers: body.followers,
      following: body.following,
      blog: body.blog,
      bio: body.bio,
      repos: body.public_repos,
    };
  }
}
