import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map } from 'rxjs';
import { Course } from './course';

@Service()
export class CourseService {
  private http = inject(HttpClient);

  readonly url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http.get<Course[]>(this.url).pipe(map((courses) => this.sortByStartDate(courses)));
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  sortByStartDate(courses: Course[]) {
    return [...courses].sort((a, b) => a.startDate.localeCompare(b.startDate));
  }
}
