import { Component, computed, inject, signal } from '@angular/core';
import { Enrollments } from '../../enrollments/enrollments';
import { CATALOG } from '../catalog-data';
import { Course } from '../course';
import { CourseCard, EnrollRequest } from '../course-card/course-card';

@Component({
  imports: [CourseCard],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  private enrollments = inject(Enrollments);

  protected courses = signal<Course[]>(CATALOG);
  protected openCount = computed(() => this.courses().filter((c) => c.seatsLeft > 0).length);

  protected enroll(request: EnrollRequest) {
    this.courses.update((courses) =>
      courses.map((c) =>
        c.id === request.course.id ? { ...c, seatsLeft: c.seatsLeft - request.seats } : c,
      ),
    );
    this.enrollments.enroll(request.course, request.seats);
  }
}
