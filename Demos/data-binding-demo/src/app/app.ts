import { Component, computed, Signal, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('data-binding-demo');

  inputSignal = signal(1);

  computedA: Signal<number> = computed(() => this.inputSignal() + this.computedC());
  computedB: Signal<number> = computed(() => this.computedA());
  computedC: Signal<number> = computed(() => this.computedB());

  protected triggerCycle() {
    try {
      console.log(this.computedA());
    } catch (e) {
      console.error(e);
    }
  }

}
