import { Component, inject } from '@angular/core';
import { CATALOG_CONFIG } from './catalog-config';
import { CourseList } from './features/courses/course-list/course-list';
import { EnrolledSummary } from './features/enrollments/enrolled-summary/enrolled-summary';
import { CourseSearch } from './features/search/course-search/course-search';

@Component({
  imports: [CourseList, EnrolledSummary, CourseSearch],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected config = inject(CATALOG_CONFIG);
}
