export function seatLabel(seatsLeft: number): string {
  if (seatsLeft === 0) {
    return 'Full';
  }
  return seatsLeft === 1 ? '1 seat left' : `${seatsLeft} seats left`;
}
