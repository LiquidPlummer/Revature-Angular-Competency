import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-plain-countdown',
  styleUrl: './plain-countdown.css',
  templateUrl: './plain-countdown.html',
})
export class PlainCountdown {
  protected secondsLeft = 60;

  constructor() {
    setInterval(() => {
      if (this.secondsLeft > 0) {
        this.secondsLeft = this.secondsLeft - 1;
      }
    }, 1000);
  }

  protected refresh() {
    // Intentionally empty: handling the click is enough to make Angular check this component.
  }
}
