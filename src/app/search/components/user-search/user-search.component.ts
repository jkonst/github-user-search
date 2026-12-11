import { Component, OnInit, inject, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { UserListComponent } from '../user-list/user-list.component';
import { UserSearchService } from './user-search.service';

export const MIN_TERM_LENGTH = 4;

@Component({
  selector: 'app-user-search',
  imports: [RouterLink, MatFormFieldModule, MatInputModule, UserListComponent],
  templateUrl: './user-search.component.html',
  styleUrl: './user-search.component.css',
})
export class UserSearchComponent implements OnInit {
  private readonly searchService = inject(UserSearchService);

  readonly term = signal('');

  ngOnInit(): void {
    this.searchService.init();
  }

  searchUser(): void {
    if (this.isInputLongEnough()) {
      this.searchService.search(this.term());
    }
  }

  isInputLongEnough(): boolean {
    return this.term().length >= MIN_TERM_LENGTH;
  }
}
