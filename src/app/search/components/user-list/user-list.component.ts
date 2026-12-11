import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { UserProfileComponent } from '../user-profile/user-profile.component';
import { PAGE_SIZE, UserSearchService } from '../user-search/user-search.service';

@Component({
  selector: 'app-user-list',
  imports: [AsyncPipe, MatCardModule, MatTableModule, MatPaginatorModule, UserProfileComponent],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css',
})
export class UserListComponent {
  private readonly userSearchService = inject(UserSearchService);

  readonly pageResult$ = this.userSearchService.pageResult$;
  readonly displayedColumns = ['login'];
  readonly pageSize = PAGE_SIZE;

  getDifferentPage(event: PageEvent, searchTerm: string): void {
    this.userSearchService.search(searchTerm, event.pageIndex + 1);
  }
}
