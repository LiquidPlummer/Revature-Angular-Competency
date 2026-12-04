import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Catalog } from '../catalog';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-course-detail',
  styleUrl: './course-detail.css',
  templateUrl: './course-detail.html',
})
export class CourseDetail {
  id = input.required<string>();

  private catalog = inject(Catalog);

  protected course = computed(() => this.catalog.find(Number(this.id())));
}
