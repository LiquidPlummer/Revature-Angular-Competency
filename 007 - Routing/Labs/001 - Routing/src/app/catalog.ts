import { Service, signal } from '@angular/core';
import { Course } from './course';

@Service()
export class Catalog {
  private catalog = signal<Course[]>([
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
  ]);

  readonly courses = this.catalog.asReadonly();

  find(courseId: number) {
    return this.catalog().find((course) => course.id === courseId);
  }
}
