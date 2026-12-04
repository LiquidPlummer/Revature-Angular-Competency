import { Component } from '@angular/core';
import { CourseCard } from './course-card/course-card';

@Component({
  imports: [CourseCard],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
