import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-volume-control',
  templateUrl: './volume-control.html',
})
export class VolumeControl {
  volume = input(0);
  volumeChange = output<number>();

  protected onSliderInput(event: Event) {
    const slider = event.target as HTMLInputElement;
    this.volumeChange.emit(Number(slider.value));
  }
}
