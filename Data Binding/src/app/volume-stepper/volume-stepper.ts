import { Component, model } from '@angular/core';

@Component({
  selector: 'app-volume-stepper',
  templateUrl: './volume-stepper.html',
})
export class VolumeStepper {
  volume = model(0);
}
