import { Component, computed, inject } from '@angular/core';
import { Catalog } from '../../courses/catalog';

@Component({
  imports: [],
  selector: 'app-manage-instructors',
  styleUrl: './manage-instructors.css',
  templateUrl: './manage-instructors.html',
})
export class ManageInstructors {
  private catalog = inject(Catalog);

  protected instructors = computed(() => this.catalog.courses().map((course) => course.instructor));
}
