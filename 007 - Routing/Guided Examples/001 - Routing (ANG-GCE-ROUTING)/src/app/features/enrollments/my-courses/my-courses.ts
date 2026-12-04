import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Enrollments } from '../enrollments';

@Component({
  imports: [RouterLink],
  selector: 'app-my-courses',
  styleUrl: './my-courses.css',
  templateUrl: './my-courses.html',
})
export class MyCourses {
  protected enrollments = inject(Enrollments);
}
