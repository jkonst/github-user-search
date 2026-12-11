import { AsyncPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, switchMap } from 'rxjs';
import { UserProfileService } from './user-profile.service';

@Component({
  selector: 'app-user-profile',
  imports: [AsyncPipe],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.css',
})
export class UserProfileComponent {
  private readonly userProfileService = inject(UserProfileService);

  readonly login = input.required<string>();
  private readonly trimmedLogin = computed(() => this.login().trim());

  readonly profile$ = toObservable(this.trimmedLogin).pipe(
    switchMap((login) => (login ? this.userProfileService.fetchProfile(login) : EMPTY)),
  );

  orNA(value: string | null | undefined): string {
    return value ? value : 'N/A';
  }
}
