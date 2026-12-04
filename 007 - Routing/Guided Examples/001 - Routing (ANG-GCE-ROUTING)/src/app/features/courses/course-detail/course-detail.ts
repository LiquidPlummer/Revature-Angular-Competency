import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Enrollments } from '../../enrollments/enrollments';
import { Catalog } from '../catalog';
import { Course } from '../course';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-course-detail',
  styleUrl: './course-detail.css',
  templateUrl: './course-detail.html',
})
export class CourseDetail {
  id = input.required<string>();

  private catalog = inject(Catalog);
  private enrollments = inject(Enrollments);
  private router = inject(Router);

  protected course = computed(() => this.catalog.find(Number(this.id())));
  protected nextId = computed(() => Number(this.id()) + 1);

  constructor() {
    console.log('CourseDetail created');
  }

  protected enroll(course: Course) {
    this.enrollments.enroll(course);
    this.router.navigate(['/my-courses']);
  }
}
