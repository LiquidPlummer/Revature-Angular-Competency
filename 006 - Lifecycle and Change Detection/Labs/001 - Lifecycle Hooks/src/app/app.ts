import { Component, signal } from '@angular/core';
import { CourseDetail } from './course-detail/course-detail';

@Component({
  imports: [CourseDetail],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected courseId = 102;
  protected detailVisible = signal(true);

  protected toggleDetail() {
    this.detailVisible.update((visible) => !visible);
  }
}
