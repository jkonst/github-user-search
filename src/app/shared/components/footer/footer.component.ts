import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  imports: [DatePipe],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  readonly copyright = 'Copyright';
  readonly author = 'jkonst';
  readonly gitUrl = 'https://github.com/jkonst';
  readonly dateTime = new Date();
}
