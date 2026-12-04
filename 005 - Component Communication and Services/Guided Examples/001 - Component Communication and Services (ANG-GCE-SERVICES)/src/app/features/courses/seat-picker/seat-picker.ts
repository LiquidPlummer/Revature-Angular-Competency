import { Component, input, model } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-seat-picker',
  styleUrl: './seat-picker.css',
  templateUrl: './seat-picker.html',
})
export class SeatPicker {
  seats = model(1);
  max = input.required<number>();

  protected decrease() {
    this.seats.update((seats) => seats - 1);
  }

  protected increase() {
    this.seats.update((seats) => seats + 1);
  }
}
