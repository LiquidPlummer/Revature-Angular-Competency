import { TestBed } from '@angular/core/testing';
import { Course } from './course';
import { Enrollments } from './enrollments';

const angular: Course = {
  id: 101,
  title: 'Angular Foundations',
  instructor: 'Dana Reyes',
  startDate: '2027-01-11',
  tuition: 1200,
  seatsLeft: 3,
};

describe('Enrollments', () => {
  let enrollments: Enrollments;

  beforeEach(() => {
    enrollments = TestBed.inject(Enrollments);
  });

  it('starts with no enrollments', () => {
    expect(enrollments.count()).toBe(0);
    expect(enrollments.isEnrolled(angular.id)).toBe(false);
  });

  it('enrolls in a course', () => {
    enrollments.enroll(angular);

    expect(enrollments.count()).toBe(1);
    expect(enrollments.isEnrolled(angular.id)).toBe(true);
  });

  it('enrolls in each course only once', () => {
    enrollments.enroll(angular);
    enrollments.enroll(angular);

    expect(enrollments.count()).toBe(1);
  });
});
