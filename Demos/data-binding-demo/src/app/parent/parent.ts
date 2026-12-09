import { Component, effect, signal } from '@angular/core';
import { Child } from '../child/child';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [Child, FormsModule],
  selector: 'app-parent',
  styleUrl: './parent.css',
  templateUrl: './parent.html',
})
export class Parent {
  count = signal(7);
  name = signal("Kyle");

  constructor() {
    effect(() => {
      console.log(this.name());
    });
  }

}
