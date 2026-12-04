import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-course-detail',
  styleUrl: './course-detail.css',
  templateUrl: './course-detail.html',
})
export class CourseDetail {
  courseId = input.required<number>();
}
