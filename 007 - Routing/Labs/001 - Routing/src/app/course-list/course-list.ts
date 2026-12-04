import { Component, inject } from '@angular/core';
import { Catalog } from '../catalog';

@Component({
  imports: [],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  protected catalog = inject(Catalog);
}
