import { Component, inject } from '@angular/core';
import { Logger } from '../../../core/logger';
import { Pricing } from '../pricing';

@Component({
  imports: [],
  selector: 'app-featured-course',
  styleUrl: './featured-course.css',
  templateUrl: './featured-course.html',
})
export class FeaturedCourse {
  private logger = inject(Logger);
  private pricing = inject(Pricing);

  protected title = 'Angular Foundations';
  protected instructor = 'Dana Reyes';
  protected startDate = 'January 11';
  protected tuition = this.pricing.discounted(1200, 10);

  constructor() {
    this.logger.log('FeaturedCourse created');
  }
}
