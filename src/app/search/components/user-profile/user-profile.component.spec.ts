import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfileComponent } from './user-profile.component';
import { userBody } from '../../../../testing/github-fixtures';

describe('UserProfileComponent', () => {
  let component: UserProfileComponent;
  let fixture: ComponentFixture<UserProfileComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProfileComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfileComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('login', 'octocat');
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
    fixture.detectChanges();
    httpMock.expectOne('https://api.github.com/users/octocat');
  });

  it('renders the profile and links to github.com', async () => {
    fixture.detectChanges();
    httpMock.expectOne('https://api.github.com/users/octocat').flush(userBody('octocat'));
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.name')?.textContent).toContain('octocat name');
    expect(el.querySelector('.bio')?.textContent).toContain('N/A');
    expect(el.querySelector('.company')?.textContent).toContain('N/A');
    expect(el.querySelector('.repos')?.textContent).toContain('5');
    expect(el.querySelector('a.profile-container')?.getAttribute('href')).toBe(
      'https://github.com/octocat',
    );
  });
});
