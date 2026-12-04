import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ManageInstructors } from './manage-instructors';

describe('ManageInstructors', () => {
  let component: ManageInstructors;
  let fixture: ComponentFixture<ManageInstructors>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageInstructors],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageInstructors);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
