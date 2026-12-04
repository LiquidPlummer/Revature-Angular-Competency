import { Component, inject, OnInit, signal } from '@angular/core';
import { Course } from '../course';
import { CourseService } from '../course-service';
import { Enrollments } from '../enrollments';
import { seatLabel } from '../seat-label';

@Component({
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList implements OnInit {
  private courseService = inject(CourseService);
  protected enrollments = inject(Enrollments);

  protected courses = signal<Course[]>([]);
  protected error = signal('');
  protected seatLabel = seatLabel;

  ngOnInit() {
    this.courseService.getAll().subscribe({
      next: (courses) => this.courses.set(courses),
      error: () => this.error.set('Could not load the courses. Is the Course API running?'),
    });
  }

  protected enroll(course: Course) {
    this.courseService.takeSeat(course).subscribe((updated) => {
      this.courses.update((courses) => courses.map((c) => (c.id === updated.id ? updated : c)));
      this.enrollments.enroll(updated);
    });
  }
}
