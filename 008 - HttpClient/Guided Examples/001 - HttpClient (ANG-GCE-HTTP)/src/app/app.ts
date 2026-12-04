import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, of } from 'rxjs';
import { CourseService } from './features/courses/course-service';
import { Session } from './features/session/session';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected session = inject(Session);
  private courseService = inject(CourseService);

  protected openCount = toSignal(
    this.courseService.getOpenCount().pipe(catchError(() => of(null))),
    { initialValue: null },
  );
}
