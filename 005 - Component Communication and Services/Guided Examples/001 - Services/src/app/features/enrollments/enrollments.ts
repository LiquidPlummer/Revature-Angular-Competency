import { Service, computed, signal } from '@angular/core';
import { Course } from '../courses/course';

export interface Enrollment {
  courseId: number;
  title: string;
  seats: number;
}

@Service()
export class Enrollments {
  private enrolled = signal<Enrollment[]>([]);

  readonly all = this.enrolled.asReadonly();
  readonly seatCount = computed(() =>
    this.enrolled().reduce((total, enrollment) => total + enrollment.seats, 0),
  );

  enroll(course: Course, seats: number) {
    const existing = this.enrolled().find((enrollment) => enrollment.courseId === course.id);
    if (existing) {
      this.enrolled.update((list) =>
        list.map((enrollment) =>
          enrollment.courseId === course.id
            ? { ...enrollment, seats: enrollment.seats + seats }
            : enrollment,
        ),
      );
    } else {
      this.enrolled.update((list) => [
        ...list,
        { courseId: course.id, title: course.title, seats },
      ]);
    }
  }

  clear() {
    this.enrolled.set([]);
  }
}
