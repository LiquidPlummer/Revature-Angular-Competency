import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Course } from './course';
import { CourseService } from './course-service';

const angular: Course = {
  id: 101,
  title: 'Angular Foundations',
  instructor: 'Dana Reyes',
  startDate: '2027-01-11',
  tuition: 1200,
  seatsLeft: 3,
};

const testing: Course = {
  id: 103,
  title: 'Testing Angular Apps',
  instructor: 'Sam Ortiz',
  startDate: '2027-03-01',
  tuition: 1100,
  seatsLeft: 0,
};

describe('CourseService', () => {
  let service: CourseService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CourseService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('gets the courses sorted by title', () => {
    let result: Course[] = [];
    service.getAll().subscribe((courses) => (result = courses));

    const req = httpTesting.expectOne('http://localhost:8080/api/courses');
    expect(req.request.method).toBe('GET');

    req.flush([testing, angular]);

    expect(result).toEqual([angular, testing]);
  });

  it('takes a seat with a PUT', () => {
    let result: Course | undefined;
    service.takeSeat(angular).subscribe((course) => (result = course));

    const req = httpTesting.expectOne({ method: 'PUT', url: 'http://localhost:8080/api/courses/101' });
    expect(req.request.body.seatsLeft).toBe(2);

    req.flush({ ...angular, seatsLeft: 2 });

    expect(result?.seatsLeft).toBe(2);
  });

  it('passes a server error to the subscriber', () => {
    let error: HttpErrorResponse | undefined;
    service.getAll().subscribe({ error: (e) => (error = e) });

    httpTesting
      .expectOne('http://localhost:8080/api/courses')
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });

    expect(error?.status).toBe(500);
  });
});
