import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CATALOG } from '../catalog-data';
import { SeatStatus } from './seat-status';

describe('SeatStatus', () => {
  let component: SeatStatus;
  let fixture: ComponentFixture<SeatStatus>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeatStatus],
    }).compileComponents();

    fixture = TestBed.createComponent(SeatStatus);
    fixture.componentRef.setInput('course', CATALOG[0]);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
