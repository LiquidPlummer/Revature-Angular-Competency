import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map } from 'rxjs';
import { Course, NewCourse } from './course';

@Service()
export class CourseService {
  private http = inject(HttpClient);

  readonly url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http.get<Course[]>(this.url);
  }

  getOpenCount() {
    return this.getAll().pipe(
      map((courses) => courses.filter((course) => course.seatsLeft > 0).length),
    );
  }

  create(course: NewCourse) {
    return this.http.post<Course>(this.url, course);
  }

  update(course: Course) {
    return this.http.put<Course>(`${this.url}/${course.id}`, course);
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
