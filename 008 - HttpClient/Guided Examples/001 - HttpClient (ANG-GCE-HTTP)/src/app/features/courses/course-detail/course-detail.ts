import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { Course } from '../course';
import { CourseService } from '../course-service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-course-detail',
  styleUrl: './course-detail.css',
  templateUrl: './course-detail.html',
})
export class CourseDetail {
  id = input.required<string>();

  private courseService = inject(CourseService);

  protected course = httpResource<Course>(() => `${this.courseService.url}/${this.id()}`);
  protected notFound = computed(() => {
    const error = this.course.error();
    return error instanceof HttpErrorResponse && error.status === 404;
  });
  protected nextId = computed(() => Number(this.id()) + 1);

  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          console.log(`CourseDetail saw a navigation to ${event.url}`);
        }
      });
  }

  protected takeSeat(course: Course) {
    this.courseService
      .update({ ...course, seatsLeft: course.seatsLeft - 1 })
      .subscribe(() => this.course.reload());
  }
}
