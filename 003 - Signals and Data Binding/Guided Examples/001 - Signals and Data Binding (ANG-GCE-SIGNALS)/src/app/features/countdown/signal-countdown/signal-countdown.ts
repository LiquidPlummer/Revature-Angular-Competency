import { Component, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-signal-countdown',
  styleUrl: './signal-countdown.css',
  templateUrl: './signal-countdown.html',
})
export class SignalCountdown {
  protected secondsLeft = signal(60);

  constructor() {
    setInterval(() => {
      if (this.secondsLeft() > 0) {
        this.secondsLeft.update((seconds) => seconds - 1);
      }
    }, 1000);
  }
}
