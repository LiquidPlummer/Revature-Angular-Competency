import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'seatStatus',
})
export class SeatStatusPipe implements PipeTransform {
  transform(seatsLeft: number, almostFullAt = 3): string {
    if (seatsLeft === 0) {
      return 'Full';
    }
    return seatsLeft <= almostFullAt ? 'Almost full' : 'Open';
  }
}
