import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SuggestCourse } from './suggest-course';

describe('SuggestCourse', () => {
  let component: SuggestCourse;
  let fixture: ComponentFixture<SuggestCourse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuggestCourse],
    }).compileComponents();

    fixture = TestBed.createComponent(SuggestCourse);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
