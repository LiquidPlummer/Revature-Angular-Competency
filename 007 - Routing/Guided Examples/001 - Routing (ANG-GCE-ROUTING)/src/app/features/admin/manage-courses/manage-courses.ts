import { Component, inject } from '@angular/core';
import { Catalog } from '../../courses/catalog';

@Component({
  imports: [],
  selector: 'app-manage-courses',
  styleUrl: './manage-courses.css',
  templateUrl: './manage-courses.html',
})
export class ManageCourses {
  protected catalog = inject(Catalog);
}
