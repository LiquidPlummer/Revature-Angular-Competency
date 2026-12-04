import { Service } from '@angular/core';
import { Course } from './course';

@Service()
export class Catalog {
  private courses: Course[] = [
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
  ];

  find(courseId: number) {
    return this.courses.find((course) => course.id === courseId);
  }
}
