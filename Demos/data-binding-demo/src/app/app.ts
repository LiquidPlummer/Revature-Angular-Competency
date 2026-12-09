import { Component, computed, Signal, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Parent } from './parent/parent';

@Component({
  imports: [RouterOutlet, Parent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('data-binding-demo');

  hello = 'What language? JS/TS.'
  stringA = "Hello"
  stringB = "Kyle"
  stringAB = this.stringA + ', ' + this.stringB

  textColor = signal("blue")

  myFunc() {console.log("test")}
  textInput(s: string) {
    console.log(s)
    this.textColor.set(s)
  }


  n = 0



}
