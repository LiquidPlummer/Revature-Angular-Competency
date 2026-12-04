import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Course, NewCourse } from '../course';
import { CourseForm } from '../course-form/course-form';
import { CourseService } from '../course-service';

@Component({
  selector: 'app-course-list',
  imports: [CourseForm, CurrencyPipe, DatePipe],
  templateUrl: './course-list.html',
  styleUrl: './course-list.css',
})
export class CourseList {
  private courseService = inject(CourseService);

  protected courses = signal<Course[]>([]);

  constructor() {
    this.load();
  }

  private load() {
    this.courses.set(this.courseService.getAll());
  }

  protected add(course: NewCourse) {
    this.courseService.create(course);
    this.load();
  }

  protected takeSeat(course: Course) {
    this.courseService.update({ ...course, seatsLeft: course.seatsLeft - 1 });
    this.load();
  }

  protected remove(course: Course) {
    this.courseService.remove(course.id);
    this.load();
  }
}
