import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MyCourses } from './my-courses';

describe('MyCourses', () => {
  let component: MyCourses;
  let fixture: ComponentFixture<MyCourses>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCourses],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MyCourses);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
