import { seatLabel } from './seat-label';

describe('seatLabel', () => {
  it('says Full when no seats are left', () => {
    expect(seatLabel(0)).toBe('Full');
  });

  it('uses the singular for one seat', () => {
    expect(seatLabel(1)).toBe('1 seat left');
  });

  it('uses the plural for several seats', () => {
    expect(seatLabel(12)).toBe('12 seats left');
  });
});
