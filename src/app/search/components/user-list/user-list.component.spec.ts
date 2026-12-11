import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserSearchService } from '../user-search/user-search.service';
import { UserListComponent } from './user-list.component';
import { linkHeader, searchBody } from '../../../../testing/github-fixtures';

describe('UserListComponent', () => {
  let component: UserListComponent;
  let fixture: ComponentFixture<UserListComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows "No users found" when there are no results', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('mat-card-title')?.textContent).toContain('No users found');
    expect(el.querySelector('mat-paginator')).toBeNull();
  });

  it('shows the total count and paginator for results', async () => {
    TestBed.inject(UserSearchService).search('octo');
    httpMock
      .expectOne((r) => r.url.startsWith('https://api.github.com/search/users'))
      .flush(searchBody(['a', 'b', 'c'], 7), {
        headers: { Link: linkHeader('octo', { next: 2, last: 3 }) },
      });
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('mat-card-title')?.textContent).toContain('Found totally 7 users');
    expect(el.querySelectorAll('app-user-profile').length).toBe(3);
    expect(el.querySelector('mat-paginator')).not.toBeNull();
  });
});
