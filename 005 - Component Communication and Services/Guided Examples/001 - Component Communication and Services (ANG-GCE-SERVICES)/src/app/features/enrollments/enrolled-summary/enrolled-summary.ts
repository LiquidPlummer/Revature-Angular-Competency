import { Component, inject } from '@angular/core';
import { Enrollments } from '../enrollments';

@Component({
  imports: [],
  selector: 'app-enrolled-summary',
  styleUrl: './enrolled-summary.css',
  templateUrl: './enrolled-summary.html',
})
export class EnrolledSummary {
  protected enrollments = inject(Enrollments);
}
