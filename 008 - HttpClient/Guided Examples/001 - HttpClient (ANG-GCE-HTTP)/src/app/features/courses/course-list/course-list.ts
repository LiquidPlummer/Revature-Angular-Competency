import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Course, NewCourse } from '../course';
import { CourseService } from '../course-service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  private courseService = inject(CourseService);

  protected slow = signal(false);
  protected courses = httpResource<Course[]>(
    () => (this.slow() ? `${this.courseService.url}?delay=2000` : this.courseService.url),
    { defaultValue: [] },
  );

  protected title = signal('');
  protected instructor = signal('');
  protected problems = signal<string[]>([]);

  protected add() {
    const course: NewCourse = {
      title: this.title(),
      instructor: this.instructor(),
      startDate: '2027-09-06',
      tuition: 1000,
      seatsLeft: 20,
    };

    this.courseService.create(course).subscribe({
      next: (created) => {
        console.log(`Created course ${created.id}`);
        this.title.set('');
        this.instructor.set('');
        this.problems.set([]);
        this.courses.reload();
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          const fields: Record<string, string> = error.error.errors;
          this.problems.set(Object.entries(fields).map(([field, problem]) => `${field} ${problem}`));
        } else {
          this.problems.set(['The course could not be saved. Try again later.']);
        }
      },
      complete: () => console.log('Create request complete'),
    });
  }

  protected remove(course: Course) {
    this.courseService.remove(course.id).subscribe({
      next: () => this.courses.reload(),
      error: () => this.problems.set([`Could not delete ${course.title}.`]),
    });
  }
}
