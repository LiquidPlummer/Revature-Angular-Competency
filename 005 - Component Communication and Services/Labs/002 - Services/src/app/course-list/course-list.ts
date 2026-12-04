import { Component, signal } from '@angular/core';
import { Course } from '../course';

@Component({
  imports: [],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  protected courses: Course[] = [
    {
      id: 101,
      title: 'Angular Foundations',
      instructor: 'Dana Reyes',
      startDate: '2027-01-11',
      tuition: 1200,
      seatsLeft: 3,
    },
    {
      id: 102,
      title: 'TypeScript Deep Dive',
      instructor: 'Priya Raman',
      startDate: '2027-02-08',
      tuition: 950,
      seatsLeft: 12,
    },
    {
      id: 103,
      title: 'Accessible Web Design',
      instructor: 'Devon Blake',
      startDate: '2027-04-12',
      tuition: 800,
      seatsLeft: 15,
    },
  ];

  protected enrolled = signal<Course[]>([]);

  protected enroll(course: Course) {
    this.enrolled.update((courses) => [...courses, course]);
  }
}
