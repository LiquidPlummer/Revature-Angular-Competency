import { Component, computed, signal } from '@angular/core';
import { Course } from '../course';

@Component({
  imports: [],
  selector: 'app-enrollment-summary',
  styleUrl: './enrollment-summary.css',
  templateUrl: './enrollment-summary.html',
})
export class EnrollmentSummary {
  protected enrolled = signal<Course[]>([]);
  protected totalTuition = computed(() =>
    this.enrolled().reduce((total, course) => total + course.tuition, 0),
  );
}
