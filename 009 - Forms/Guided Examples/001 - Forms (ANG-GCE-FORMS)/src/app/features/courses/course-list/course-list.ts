import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course } from '../course';
import { CourseService } from '../course-service';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  private courseService = inject(CourseService);

  protected courses = httpResource<Course[]>(() => this.courseService.url, { defaultValue: [] });
}
