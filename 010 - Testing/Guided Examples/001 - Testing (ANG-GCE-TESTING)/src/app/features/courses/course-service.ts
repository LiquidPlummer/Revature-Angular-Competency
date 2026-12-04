import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map } from 'rxjs';
import { Course } from './course';

@Service()
export class CourseService {
  private http = inject(HttpClient);

  readonly url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http
      .get<Course[]>(this.url)
      .pipe(map((courses) => [...courses].sort((a, b) => a.title.localeCompare(b.title))));
  }

  takeSeat(course: Course) {
    return this.http.put<Course>(`${this.url}/${course.id}`, { ...course, seatsLeft: course.seatsLeft - 1 });
  }
}
