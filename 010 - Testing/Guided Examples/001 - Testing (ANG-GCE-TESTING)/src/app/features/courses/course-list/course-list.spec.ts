import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';
import { Course } from '../course';
import { CourseService } from '../course-service';
import { CourseList } from './course-list';

const courses: Course[] = [
  {
    id: 101,
    title: 'Angular Foundations',
    instructor: 'Dana Reyes',
    startDate: '2027-01-11',
    tuition: 1200,
    seatsLeft: 3,
  },
  {
    id: 103,
    title: 'Testing Angular Apps',
    instructor: 'Sam Ortiz',
    startDate: '2027-03-01',
    tuition: 1100,
    seatsLeft: 0,
  },
];

describe('CourseList', () => {
  let fixture: ComponentFixture<CourseList>;
  let el: HTMLElement;
  let courseService: { getAll: Mock; takeSeat: Mock };

  beforeEach(async () => {
    courseService = {
      getAll: vi.fn(() => of(courses)),
      takeSeat: vi.fn((course: Course) => of({ ...course, seatsLeft: course.seatsLeft - 1 })),
    };

    await TestBed.configureTestingModule({
      imports: [CourseList],
      providers: [{ provide: CourseService, useValue: courseService }],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseList);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows a row for each course', () => {
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.querySelector('tbody tr')?.textContent).toContain('Angular Foundations');
  });

  it('shows how many seats each course has left', () => {
    const seats = el.querySelectorAll('.seats');

    expect(seats[0].textContent).toContain('3 seats left');
    expect(seats[1].textContent).toContain('Full');
  });

  it('disables Enroll for a full course', () => {
    const buttons = el.querySelectorAll('button');

    expect(buttons[0].disabled).toBe(false);
    expect(buttons[1].disabled).toBe(true);
  });

  it('enrolls in a course when Enroll is clicked', async () => {
    const button = el.querySelector('button') as HTMLButtonElement;

    button.click();
    await fixture.whenStable();

    expect(courseService.takeSeat).toHaveBeenCalledWith(courses[0]);
    expect(el.querySelector('.seats')?.textContent).toContain('2 seats left');
    expect(el.querySelector('.summary')?.textContent).toContain('Enrolled in 1 of 2 courses');
    expect(button.disabled).toBe(true);
  });
});

describe('CourseList when loading fails', () => {
  it('shows an error message', async () => {
    await TestBed.configureTestingModule({
      imports: [CourseList],
      providers: [{ provide: CourseService, useValue: { getAll: () => throwError(() => new Error('down')) } }],
    }).compileComponents();

    const fixture = TestBed.createComponent(CourseList);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.error')?.textContent).toContain('Could not load the courses');
  });
});
