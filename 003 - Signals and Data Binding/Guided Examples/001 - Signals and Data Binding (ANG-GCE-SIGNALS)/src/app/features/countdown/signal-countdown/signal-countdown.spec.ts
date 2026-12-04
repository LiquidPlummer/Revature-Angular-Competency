import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalCountdown } from './signal-countdown';

describe('SignalCountdown', () => {
  let component: SignalCountdown;
  let fixture: ComponentFixture<SignalCountdown>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignalCountdown],
    }).compileComponents();

    fixture = TestBed.createComponent(SignalCountdown);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
