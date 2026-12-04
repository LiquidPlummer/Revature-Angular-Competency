import { Component, computed, input } from '@angular/core';
import { Course } from '../course';

@Component({
  imports: [],
  selector: 'app-seat-status',
  styleUrl: './seat-status.css',
  templateUrl: './seat-status.html',
})
export class SeatStatus {
  course = input.required<Course>();

  protected label = computed(() => {
    const seatsLeft = this.course().seatsLeft;
    if (seatsLeft === 0) {
      return 'Full';
    }
    return seatsLeft <= 3 ? `Almost full: ${seatsLeft} left` : 'Open';
  });
}
