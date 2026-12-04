import { Component } from '@angular/core';
import { CourseList } from './course-list/course-list';
import { EnrollmentSummary } from './enrollment-summary/enrollment-summary';

@Component({
  imports: [CourseList, EnrollmentSummary],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
