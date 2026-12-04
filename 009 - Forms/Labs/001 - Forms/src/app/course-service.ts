import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Course, NewCourse } from './course';

@Service()
export class CourseService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http.get<Course[]>(this.url);
  }

  create(course: NewCourse) {
    return this.http.post<Course>(this.url, course);
  }
}
