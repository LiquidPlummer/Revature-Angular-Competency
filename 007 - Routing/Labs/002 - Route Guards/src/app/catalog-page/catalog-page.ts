import { Component } from '@angular/core';
import { Course } from '../course';

@Component({
  imports: [],
  selector: 'app-catalog-page',
  styleUrl: './catalog-page.css',
  templateUrl: './catalog-page.html',
})
export class CatalogPage {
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
      title: 'Testing Angular Apps',
      instructor: 'Sam Ortiz',
      startDate: '2027-03-01',
      tuition: 1100,
      seatsLeft: 0,
    },
  ];
}
