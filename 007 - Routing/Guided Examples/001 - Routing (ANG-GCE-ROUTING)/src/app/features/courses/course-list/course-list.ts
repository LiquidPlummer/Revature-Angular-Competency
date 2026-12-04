import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../catalog';

@Component({
  imports: [RouterLink],
  selector: 'app-course-list',
  styleUrl: './course-list.css',
  templateUrl: './course-list.html',
})
export class CourseList {
  sort = input<string>();

  private catalog = inject(Catalog);

  protected courses = computed(() => {
    const courses = this.catalog.courses();
    if (this.sort() === 'title') {
      return [...courses].sort((a, b) => a.title.localeCompare(b.title));
    }
    return courses;
  });
}
