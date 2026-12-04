import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AddCourse } from '../add-course/add-course';
import { Course } from '../course';
import { CourseService } from '../course-service';

@Component({
  selector: 'app-course-list',
  imports: [AddCourse, CurrencyPipe, DatePipe],
  templateUrl: './course-list.html',
  styleUrl: './course-list.css',
})
export class CourseList {
  private courseService = inject(CourseService);

  protected courses = signal<Course[]>([]);
  protected message = signal('');

  constructor() {
    this.load();
  }

  protected load() {
    this.courseService.getAll().subscribe({
      next: (courses) => {
        this.courses.set(courses);
        this.message.set('');
      },
      error: () => this.message.set('Could not load courses. Is the Course API running?'),
    });
  }
}
