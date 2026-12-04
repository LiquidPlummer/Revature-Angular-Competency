import { Service, signal } from '@angular/core';
import { Course } from '../courses/course';

@Service()
export class Enrollments {
  private enrolled = signal<Course[]>([]);

  readonly courses = this.enrolled.asReadonly();

  enroll(course: Course) {
    if (!this.enrolled().some((enrolled) => enrolled.id === course.id)) {
      this.enrolled.update((courses) => [...courses, course]);
    }
  }
}
