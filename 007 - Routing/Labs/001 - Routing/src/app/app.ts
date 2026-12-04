import { Component } from '@angular/core';
import { CourseDetail } from './course-detail/course-detail';
import { CourseList } from './course-list/course-list';

@Component({
  imports: [CourseDetail, CourseList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
