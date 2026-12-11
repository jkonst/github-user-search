import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { UserSearchComponent } from './search/components/user-search/user-search.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';
import { RateLimitComponent } from './shared/components/rate-limit/rate-limit.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'search', component: UserSearchComponent },
  { path: 'rate-exceeded', component: RateLimitComponent },
  { path: '**', component: NotFoundComponent },
];
