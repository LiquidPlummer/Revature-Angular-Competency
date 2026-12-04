import { Component, inject, OnInit, signal } from '@angular/core';
import { Course } from '../course';
import { CourseService } from '../course-service';

@Component({
  imports: [],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList implements OnInit {
  private courseService = inject(CourseService);

  protected courses = signal<Course[]>([]);
  protected error = signal('');

  ngOnInit() {
    this.courseService.getAll().subscribe({
      next: (courses) => this.courses.set(courses),
      error: () => this.error.set('Could not load the courses.'),
    });
  }

  protected remove(course: Course) {
    this.courseService.remove(course.id).subscribe(() => {
      this.courses.update((courses) => courses.filter((c) => c.id !== course.id));
    });
  }
}
