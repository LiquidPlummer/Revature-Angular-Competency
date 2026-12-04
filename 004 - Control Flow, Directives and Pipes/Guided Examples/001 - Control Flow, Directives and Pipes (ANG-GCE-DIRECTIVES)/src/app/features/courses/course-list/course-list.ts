import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { Highlight } from '../../../shared/highlight';
import { Course } from '../course';
import { SeatStatusPipe } from '../seat-status-pipe';

const CATALOG: Course[] = [
  {
    id: 101,
    title: 'Angular Foundations',
    level: 'beginner',
    startDate: '2027-01-11',
    tuition: 1200,
    seatsLeft: 3,
  },
  {
    id: 102,
    title: 'TypeScript Deep Dive',
    level: 'intermediate',
    startDate: '2027-02-08',
    tuition: 950,
    seatsLeft: 12,
  },
  {
    id: 103,
    title: 'Testing Angular Apps',
    level: 'advanced',
    startDate: '2027-03-01',
    tuition: 1100,
    seatsLeft: 0,
  },
  {
    id: 104,
    title: 'Accessible Web Design',
    level: 'beginner',
    startDate: '2027-04-12',
    tuition: 800,
    seatsLeft: 15,
  },
  {
    id: 105,
    title: 'State Management Patterns',
    level: 'intermediate',
    startDate: '2027-05-03',
    tuition: 1250,
    seatsLeft: 1,
  },
];

@Component({
  imports: [CurrencyPipe, DatePipe, UpperCasePipe, SeatStatusPipe, Highlight],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  protected courses = signal<Course[]>(CATALOG);

  protected takeSeat(id: number) {
    this.courses.update((courses) =>
      courses.map((course) =>
        course.id === id ? { ...course, seatsLeft: course.seatsLeft - 1 } : course,
      ),
    );
  }

  protected sortBySeats() {
    this.courses.update((courses) => [...courses].sort((a, b) => a.seatsLeft - b.seatsLeft));
  }

  protected clearCatalog() {
    this.courses.set([]);
  }

  protected restoreCatalog() {
    this.courses.set(CATALOG);
  }
}
