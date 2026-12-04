import { Component } from '@angular/core';
import { CourseList } from './features/courses/course-list/course-list';

@Component({
  imports: [CourseList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
