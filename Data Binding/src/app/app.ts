import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VolumeControl } from './volume-control/volume-control';
import { VolumeStepper } from './volume-stepper/volume-stepper';

@Component({
  imports: [FormsModule, VolumeControl, VolumeStepper],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected username = signal('ada');
  protected volume = signal(5);
  protected typedChanges = signal(0);

  protected onNameInput(event: Event) {
    console.log('$event:', event);
    const input = event.target as HTMLInputElement;
    this.username.set(input.value);
  }

  protected reset() {
    this.username.set('ada');
    this.volume.set(5);
  }

  protected onUsernameTyped(name: string) {
    this.typedChanges.update((count) => count + 1);
    console.log(`ngModelChange: "${name}"`);
  }
}
