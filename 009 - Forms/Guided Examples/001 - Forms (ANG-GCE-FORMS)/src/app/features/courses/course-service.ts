import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Course, NewCourse } from './course';

@Service()
export class CourseService {
  private http = inject(HttpClient);

  readonly url = 'http://localhost:8080/api/courses';

  getById(id: number) {
    return this.http.get<Course>(`${this.url}/${id}`);
  }

  create(course: NewCourse) {
    return this.http.post<Course>(this.url, course);
  }

  update(course: Course) {
    return this.http.put<Course>(`${this.url}/${course.id}`, course);
  }
}
