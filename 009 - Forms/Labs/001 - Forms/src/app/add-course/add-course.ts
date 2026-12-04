import { Component, inject, output } from '@angular/core';
import { Course } from '../course';
import { CourseService } from '../course-service';

@Component({
  selector: 'app-add-course',
  imports: [],
  templateUrl: './add-course.html',
  styleUrl: './add-course.css',
})
export class AddCourse {
  private courseService = inject(CourseService);

  added = output<Course>();
}
