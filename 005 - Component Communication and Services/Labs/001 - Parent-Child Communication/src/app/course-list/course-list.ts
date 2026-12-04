import { Component, signal } from '@angular/core';
import { CourseCard } from '../course-card/course-card';
import { Course } from '../course';

const CATALOG: Course[] = [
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
    title: 'Testing Angular Apps',
    instructor: 'Sam Ortiz',
    startDate: '2027-03-01',
    tuition: 1100,
    seatsLeft: 0,
  },
  {
    id: 104,
    title: 'Accessible Web Design',
    instructor: 'Devon Blake',
    startDate: '2027-04-12',
    tuition: 800,
    seatsLeft: 15,
  },
];

@Component({
  imports: [CourseCard],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  protected courses = signal<Course[]>(CATALOG);
}
