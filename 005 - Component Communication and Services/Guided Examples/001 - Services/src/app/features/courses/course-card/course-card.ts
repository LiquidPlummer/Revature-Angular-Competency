import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';
import { Course } from '../course';
import { SeatPicker } from '../seat-picker/seat-picker';

const MAX_SEATS_PER_ENROLLMENT = 4;

export interface EnrollRequest {
  course: Course;
  seats: number;
}

@Component({
  imports: [CurrencyPipe, DatePipe, SeatPicker],
  selector: 'app-course-card',
  styleUrl: './course-card.css',
  templateUrl: './course-card.html',
})
export class CourseCard {
  course = input.required<Course>();
  enrollRequested = output<EnrollRequest>();

  protected seats = signal(1);
  protected isFull = computed(() => this.course().seatsLeft === 0);
  protected maxSeats = computed(() =>
    Math.min(this.course().seatsLeft, MAX_SEATS_PER_ENROLLMENT),
  );

  protected requestEnroll() {
    this.enrollRequested.emit({ course: this.course(), seats: this.seats() });
    this.seats.set(1);
  }
}
