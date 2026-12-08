# Testing Services and HTTP

Services hold most of an application's logic and all of its HTTP calls, which makes them the most valuable code to test, and often the easiest. A service has no template, so its tests are close to the function tests we've already written: get an instance, call a method, check the result.

---

## Testing a Service

Here's a service that tracks which courses the user has enrolled in, built on signals:

```typescript
@Service()
export class Enrollments {
  private courses = signal<Course[]>([]);

  readonly count = computed(() => this.courses().length);

  enroll(course: Course) {
    if (!this.isEnrolled(course.id)) {
      this.courses.update((courses) => [...courses, course]);
    }
  }

  isEnrolled(id: number) {
    return this.courses().some((course) => course.id === id);
  }
}
```

*`enrollments.ts`: a service with state and rules, and no dependencies.*

`ng generate service` writes a spec that gets the service from `TestBed`:

```typescript
describe('Enrollments', () => {
  let enrollments: Enrollments;

  beforeEach(() => {
    enrollments = TestBed.inject(Enrollments);
  });

  it('starts with no enrollments', () => {
    expect(enrollments.count()).toBe(0);
  });

  it('enrolls in each course only once', () => {
    enrollments.enroll(course);
    enrollments.enroll(course);

    expect(enrollments.count()).toBe(1);
    expect(enrollments.isEnrolled(course.id)).toBe(true);
  });
});
```

*Getting the service from `TestBed` and testing its rules through its public methods.*

**`TestBed.inject()`** asks the test's injector for the service, the same way `inject()` does inside the app. Because `TestBed` is rebuilt for every test, each test gets a new instance, so enrollments made in one test never leak into the next.

For a service like this one, `new Enrollments()` would work too. Most services have dependencies, though, and a service that calls `inject()` can only be created inside an injection context. `new CourseService()` throws `NG0203: The HttpClient token injection failed. inject() function must be called from an injection context`. `TestBed.inject()` works for every service, dependencies included, so it's the habit worth keeping.

Signals need nothing special in a test: reading `count()` returns its current value, and a `computed()` is up to date as soon as it's read.

---

## Replacing Dependencies with Test Doubles

Testing `CourseList` with the real `CourseService` sends real HTTP requests. That test passes only while the Course API is running, its results depend on whatever data the server holds that day, and a failure doesn't say whether the component or the server was at fault.

A unit test should test one unit. When the code under test depends on something slow, external or unpredictable, the test replaces that dependency with a **test double**: a stand-in object that looks like the dependency from the outside, and whose behavior the test controls completely.

Doubles go in through `providers`. So far every entry there has been a class, which tells Angular to create an instance of it. A **provider object** gives us more control: `provide` names the dependency to replace, here the `CourseService` class, and `useValue` gives a ready-made object to hand out instead:

```typescript
import type { Mock } from 'vitest';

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
  await fixture.whenStable();
});
```

*Every `inject(CourseService)` in this test now receives the double, so the component gets the test's own data with no network involved.*

The double only needs the methods the component calls. Each one returns what the real method would: an observable, created with RxJS's `of()`, which emits the given value straight away. The component can't tell the difference, which is the point: we're testing how `CourseList` uses whatever its service gives it.

Note that `useValue` doesn't check the double's shape against the real class. If the component calls a method the double doesn't have, Vitest reports an unhandled error, `TypeError: this.courseService.takeSeat is not a function`, and the run fails.

### Checking Calls with `vi.fn()`

Wrapping each method in **`vi.fn()`** makes it a **mock function**: it runs the function we give it, and also records every call. `vi` is Vitest's toolkit object, a global like `describe` and `expect`, and `Mock` is the type of a mock function, imported from `vitest` to declare the double's variable. Mock functions have their own matchers:

| Matcher | Passes when |
|---|---|
| `toHaveBeenCalled()` | The function was called at least once |
| `toHaveBeenCalledTimes(n)` | It was called exactly `n` times |
| `toHaveBeenCalledWith(...args)` | Some call received these arguments |

*Matchers for mock functions.*

That lets a test check what the component *asked for*, not just what it rendered:

```typescript
it('takes a seat on the server when Enroll is clicked', async () => {
  const el: HTMLElement = fixture.nativeElement;

  (el.querySelector('button') as HTMLButtonElement).click();
  await fixture.whenStable();

  expect(courseService.takeSeat).toHaveBeenCalledWith(courses[0]);
  expect(el.querySelector('.seats')?.textContent).toContain('2 seats left');
});
```

*Clicking Enroll, then checking both the call the component made and the result it rendered.*

Creating the double inside `beforeEach` matters: each test gets new mock functions with no recorded calls, so a call made in one test can't satisfy `toHaveBeenCalled()` in another.

### Doubles for Failure

A double makes the unhappy path just as easy to test. RxJS's **`throwError()`** creates an observable that fails as soon as it's subscribed to, just as a failed request would:

```typescript
it('shows an error when the courses fail to load', async () => {
  await TestBed.configureTestingModule({
    imports: [CourseList],
    providers: [{ provide: CourseService, useValue: { getAll: () => throwError(() => new Error('down')) } }],
  }).compileComponents();

  const fixture = TestBed.createComponent(CourseList);
  await fixture.whenStable();

  expect(fixture.nativeElement.querySelector('.error')?.textContent).toContain('Could not load');
});
```

*A double whose `getAll()` fails, to check that the component shows its error message (from an `error` handler in its `subscribe()`). Against a real server, that path is hard to reach on demand.*

What to replace is a judgment call. Replace what crosses a boundary (the network, the clock, browser storage) or what's expensive to set up. A simple in-memory service like `Enrollments` can stay real: the component test exercises it along the way, and replacing it would only make the test less realistic.

---

## Testing HTTP Calls

The component tests replaced `CourseService` entirely, so the service's own HTTP code is still untested: which URL it calls, with which method and body, and what it does with the response. Testing that needs the requests to go somewhere the test controls.

```typescript
@Service()
export class CourseService {
  private http = inject(HttpClient);

  readonly url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http
      .get<Course[]>(this.url)
      .pipe(map((courses) => [...courses].sort((a, b) => a.title.localeCompare(b.title))));
  }

  takeSeat(course: Course) {
    return this.http.put<Course>(`${this.url}/${course.id}`, { ...course, seatsLeft: course.seatsLeft - 1 });
  }
}
```

*`course-service.ts`: a GET that sorts its result, and a PUT that sends a changed course.*

Angular's HTTP testing support does that. **`provideHttpClientTesting()`** swaps `HttpClient`'s backend, the part that actually sends requests, for one that holds every request in memory. **`HttpTestingController`** is how the test inspects those requests and answers them:

```typescript
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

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
});
```

*Setting up an HTTP test: the app's `provideHttpClient()`, then the testing backend on top of it.*

The order of the two providers matters. `provideHttpClient()` configures the client as the app does, and `provideHttpClientTesting()` must come **after** it to replace the backend. Listed the other way round, the real backend wins and the test's requests go out to the network.

A test then follows the request's whole life:

```typescript
it('gets the courses sorted by title', () => {
  let result: Course[] = [];
  service.getAll().subscribe((courses) => (result = courses));

  const req = httpTesting.expectOne('http://localhost:8080/api/courses');
  expect(req.request.method).toBe('GET');

  req.flush([typescript, angular]);

  expect(result).toEqual([angular, typescript]);
});
```

*Subscribing, finding the request, answering it, then checking what the subscriber received.*

1. **Subscribe.** HTTP observables are lazy, as the HttpClient unit showed. Without a subscription there's no request to find, and `expectOne()` fails with `Expected one matching request for criteria "Match URL: …", found none`.
2. **`expectOne(url)`** finds the single pending request for that URL and returns it as a **`TestRequest`**. It fails if there's no match or more than one. It also accepts `{ method, url }` to match both.
3. **Check the request.** `req.request` is the `HttpRequest` the service built: its `method`, `url`, `headers` and `body`.
4. **`req.flush(body)`** answers the request with a `200` response. The answer is delivered immediately, so the subscriber has already run on the next line.
5. **Check the result.** Here the service's `map` has sorted the courses, which is the service's own logic and the thing most worth testing.

A request with a body is checked the same way:

```typescript
it('takes a seat with a PUT', () => {
  service.takeSeat(angular).subscribe();

  const req = httpTesting.expectOne({ method: 'PUT', url: 'http://localhost:8080/api/courses/101' });
  expect(req.request.body.seatsLeft).toBe(angular.seatsLeft - 1);
  req.flush({ ...angular, seatsLeft: angular.seatsLeft - 1 });
});
```

*Checking the method, the URL with the course's id, and the body the service sends.*

`flush()` can also answer with an error, given a status:

```typescript
it('passes a server error to the subscriber', () => {
  let error: HttpErrorResponse | undefined;
  service.getAll().subscribe({ error: (e) => (error = e) });

  httpTesting
    .expectOne('http://localhost:8080/api/courses')
    .flush('Server error', { status: 500, statusText: 'Internal Server Error' });

  expect(error?.status).toBe(500);
});
```

*Answering with a `500`, so the subscriber's `error` callback receives an `HttpErrorResponse`.*

Finally, **`httpTesting.verify()`** in `afterEach` fails the test if any request was made but never answered: `Expected no open requests, found 1: GET http://localhost:8080/api/courses`. That catches code that sends a request the test didn't expect, such as a duplicate call.

---

## Key Takeaways

- Test a service by getting it with `TestBed.inject()`, which gives each test a fresh instance and works for services that `inject()` their own dependencies.
- A test double replaces a dependency the test shouldn't depend on, such as a service that calls the network. Supply it with `{ provide: CourseService, useValue: double }` in `providers`.
- A double's methods return what the real ones would: `of(value)` for success, `throwError(() => error)` for failure.
- `vi.fn()` records calls, so `toHaveBeenCalledWith()` can check what the code asked its dependency to do. Create doubles in `beforeEach` so each test starts clean.
- Test HTTP code with `provideHttpClient()` followed by `provideHttpClientTesting()`. With `HttpTestingController`, subscribe, `expectOne()` the request, check it, `flush()` a response, then check the result.
- `httpTesting.verify()` in `afterEach` fails any test that leaves a request unanswered.
