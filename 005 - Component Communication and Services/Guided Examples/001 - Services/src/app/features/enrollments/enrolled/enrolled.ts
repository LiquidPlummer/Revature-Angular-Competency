import { Component, inject } from '@angular/core';
import { Card } from '../../../shared/card/card';
import { Enrollments } from '../enrollments';

@Component({
  imports: [Card],
  selector: 'app-enrolled',
  styleUrl: './enrolled.css',
  templateUrl: './enrolled.html',
})
export class Enrolled {
  protected enrollments = inject(Enrollments);

}
