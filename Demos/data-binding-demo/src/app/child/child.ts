import { Component, EventEmitter, Input, model, Output, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-child',
  styleUrl: './child.css',
  templateUrl: './child.html',
})
export class Child {
  count = model(0);

  increment() {
    this.count.update(() => this.count() + 1)
  }

}
