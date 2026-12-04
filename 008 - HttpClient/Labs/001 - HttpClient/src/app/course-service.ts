import { Service } from '@angular/core';
import { Course, NewCourse } from './course';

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
];

@Service()
export class CourseService {
  private courses = [...CATALOG];
  private nextId = 104;

  getAll(): Course[] {
    return [...this.courses];
  }

  create(course: NewCourse): Course {
    const created = { ...course, id: this.nextId++ };
    this.courses.push(created);
    return created;
  }

  update(course: Course): Course {
    this.courses = this.courses.map((c) => (c.id === course.id ? course : c));
    return course;
  }

  remove(id: number): void {
    this.courses = this.courses.filter((c) => c.id !== id);
  }
}
