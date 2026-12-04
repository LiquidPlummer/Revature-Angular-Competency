import { Component, signal } from '@angular/core';
import { Course } from '../course';

const CATALOG: Course[] = [
  {
    id: 101,
    title: 'intro to angular',
    instructor: 'elena marsh',
    startDate: '2027-01-20T09:00:00',
    tuition: 895,
    seatsLeft: 5,
  },
  {
    id: 102,
    title: 'typescript fundamentals',
    instructor: 'priya raman',
    startDate: '2027-02-03T18:30:00',
    tuition: 640,
    seatsLeft: 3,
  },
  {
    id: 103,
    title: 'web accessibility',
    instructor: 'devon blake',
    startDate: '2027-02-17T13:00:00',
    tuition: 1250,
    seatsLeft: 0,
  },
  {
    id: 104,
    title: 'database design',
    instructor: 'sam ortiz',
    startDate: '2027-03-02T09:00:00',
    tuition: 1100,
    seatsLeft: 24,
  },
  {
    id: 105,
    title: 'version control with git',
    instructor: 'maya chen',
    startDate: '2027-03-16T16:15:00',
    tuition: 425,
    seatsLeft: 1,
  },
];

@Component({
  imports: [],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  protected courses = signal<Course[]>(CATALOG);
}
