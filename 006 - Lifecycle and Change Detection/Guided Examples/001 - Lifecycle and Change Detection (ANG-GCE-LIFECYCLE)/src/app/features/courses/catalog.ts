import { Service } from '@angular/core';
import { CATALOG } from './catalog-data';

@Service()
export class Catalog {
  readonly courses = CATALOG;

  find(courseId: number) {
    return this.courses.find((course) => course.id === courseId);
  }
}
