import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EnrolledSummary } from './enrolled-summary';

describe('EnrolledSummary', () => {
  let component: EnrolledSummary;
  let fixture: ComponentFixture<EnrolledSummary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnrolledSummary],
    }).compileComponents();

    fixture = TestBed.createComponent(EnrolledSummary);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
