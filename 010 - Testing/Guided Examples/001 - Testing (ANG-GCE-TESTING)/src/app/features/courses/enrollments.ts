import { computed, Service, signal } from '@angular/core';
import { Course } from './course';

@Service()
export class Enrollments {
  private courses = signal<Course[]>([]);

  readonly count = computed(() => this.courses().length);

  enroll(course: Course) {
    if (!this.isEnrolled(course.id)) {
      this.courses.update((courses) => [...courses, course]);
    }
  }

  isEnrolled(id: number) {
    return this.courses().some((course) => course.id === id);
  }
}
