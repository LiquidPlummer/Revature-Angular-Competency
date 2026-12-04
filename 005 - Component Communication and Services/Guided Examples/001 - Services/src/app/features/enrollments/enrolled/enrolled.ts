import { Component, inject } from '@angular/core';
import { Enrollments } from '../enrollments';

@Component({
  imports: [],
  selector: 'app-enrolled',
  styleUrl: './enrolled.css',
  templateUrl: './enrolled.html',
})
export class Enrolled {
  protected enrollments = inject(Enrollments);
}
