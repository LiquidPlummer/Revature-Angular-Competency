import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlainCountdown } from './plain-countdown';

describe('PlainCountdown', () => {
  let component: PlainCountdown;
  let fixture: ComponentFixture<PlainCountdown>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlainCountdown],
    }).compileComponents();

    fixture = TestBed.createComponent(PlainCountdown);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
