import { Service, inject } from '@angular/core';
import { Logger } from '../../core/logger';

@Service()
export class Pricing {
  private logger = inject(Logger);

  discounted(amount: number, percent: number): number {
    const result = amount * (1 - percent / 100);
    this.logger.log(`Discounted ${amount} by ${percent}% to ${result}`);
    return result;
  }
}
