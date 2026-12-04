import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Enrolled } from './enrolled';

describe('Enrolled', () => {
  let component: Enrolled;
  let fixture: ComponentFixture<Enrolled>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Enrolled],
    }).compileComponents();

    fixture = TestBed.createComponent(Enrolled);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
