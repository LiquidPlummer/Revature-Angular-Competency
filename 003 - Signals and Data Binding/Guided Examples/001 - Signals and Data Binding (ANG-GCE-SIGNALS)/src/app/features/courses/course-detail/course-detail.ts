import { Component, computed, effect, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-course-detail',
  styleUrl: './course-detail.css',
  templateUrl: './course-detail.html',
})
export class CourseDetail {
  protected title = signal('Angular Foundations');
  protected instructor = signal('Dana Reyes');
  protected capacity = signal(25);
  protected seatsTaken = signal(22);

  protected seatsLeft = computed(() => this.capacity() - this.seatsTaken());
  protected isFull = computed(() => this.seatsLeft() === 0);

  protected favorite = signal(localStorage.getItem('favorite-course') === 'true');

  constructor() {
    effect(() => {
      localStorage.setItem('favorite-course', String(this.favorite()));
      console.log(`Saved favorite: ${this.favorite()}`);
    });
  }

  protected enroll() {
    this.seatsTaken.update((taken) => taken + 1);
  }

  protected withdraw() {
    this.seatsTaken.update((taken) => taken - 1);
  }

  protected toggleFavorite() {
    this.favorite.update((isFavorite) => !isFavorite);
  }
}
