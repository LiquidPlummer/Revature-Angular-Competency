import { Component } from '@angular/core';
import { CourseList } from './features/courses/course-list/course-list';
import { Enrolled } from './features/enrollments/enrolled/enrolled';
import { SearchPane } from './features/search/search-pane/search-pane';

@Component({
  imports: [CourseList, Enrolled, SearchPane],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
