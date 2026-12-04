import { Service, signal } from '@angular/core';
import { CATALOG } from './catalog-data';

@Service()
export class Catalog {
  private catalog = signal(CATALOG);

  readonly courses = this.catalog.asReadonly();

  find(courseId: number) {
    return this.catalog().find((course) => course.id === courseId);
  }
}
