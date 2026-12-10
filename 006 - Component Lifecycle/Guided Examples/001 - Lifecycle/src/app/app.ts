import { Component, inject, signal } from '@angular/core';
import { Catalog } from './features/courses/catalog';
import { CourseDetail } from './features/courses/course-detail/course-detail';

@Component({
  imports: [CourseDetail],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected catalog = inject(Catalog);
  protected showDetail = signal(false);
  protected selectedId = signal(0);

  protected view(courseId: number) {
    this.selectedId.set(courseId);
    this.showDetail.set(true);
  }

  constructor() {
    // Whjatever
  }

}
