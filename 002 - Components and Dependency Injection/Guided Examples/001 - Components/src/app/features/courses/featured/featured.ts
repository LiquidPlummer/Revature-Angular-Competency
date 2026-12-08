import { Component, inject } from '@angular/core';
import { Logger } from '../../../core/logger';
import { Pricing } from '../pricing';

@Component({
  imports: [],
  selector: 'app-featured',
  styleUrl: './featured.css',
  templateUrl: './featured.html',
})
export class Featured {
  private logger = inject(Logger);
  private pricing = inject(Pricing);

  protected title = 'Angular Foundations';
  protected instructor = 'Dana Reyes';
  protected startDate = 'January 11';
  protected tuition = this.pricing.discounted(1200, 10);
  protected seatsLeft = 12;

  constructor() {
    this.logger.log('Featured created');
  }

  protected takeSeat() {
    this.seatsLeft = this.seatsLeft - 1;
  }
}
