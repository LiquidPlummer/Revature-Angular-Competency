# Testing

This project is a small course catalog that loads its courses from the Course API and lets us enroll in them, and it comes with a full set of unit tests. The app is deliberately simple; the specs are what we're here to read. Through them we'll explore running tests with `ng test` and Vitest, the anatomy of a spec, testing a service, testing HTTP calls with `HttpTestingController`, and testing a component by rendering it, querying its DOM and clicking it, with a test double standing in for its service.

---

## Running the Project

| Tool | Version |
|---|---|
| Angular CLI | 22.3 |
| Angular | 22.3 |
| Vitest | 5.x (installed with the project) |
| Node.js | 22.22.3 or later 22.x, 24.15 or later 24.x, or 26+ |
| npm | Installed with Node.js |
| TypeScript | 6.0 (installed with the project) |
| JDK | 21 or later, for the Course API |

*Versions this project was built and tested with. Supported Node.js versions for each Angular release are listed at `angular.dev/reference/versions`.*

From this folder, install the dependencies first:

```bash
npm install
```

*Installing the project's dependencies, including Vitest and jsdom for the tests.*

**The tests need nothing else.** Every test replaces the network with something it controls, so `ng test` works with no server running. We'll start there in a moment.

**The app needs the Course API**, if we want to see it running. From the `Course API` folder at the root of the course materials, in its own terminal:

```bash
./mvnw spring-boot:run
```

*Starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

Then, from this folder, `ng serve`, and open `http://localhost:4200`. We see "Course Catalog", the line "Enrolled in 0 of 5 courses", and a table of five courses sorted by title, each with its seats left and an **Enroll** button. Testing Angular Apps is full, so its button is disabled. Clicking **Enroll** on another course takes a seat on the server: the seat count drops by one, the summary reads "Enrolled in 1 of 5 courses", and that button is disabled. Restarting the API resets its data.

```
src/app/
  app.ts                          App           the page: a heading and the course list
  app.spec.ts
  features/courses/
    seat-label.ts                 seatLabel()   "Full", "1 seat left", "12 seats left"
    seat-label.spec.ts
    enrollments.ts                Enrollments   which courses we've enrolled in (signals)
    enrollments.spec.ts
    course-service.ts             CourseService GET the courses, PUT a course with one fewer seat
    course-service.spec.ts
    course-list/
      course-list.ts              CourseList    the table, the summary and the Enroll buttons
      course-list.spec.ts
```

*Every file with logic has a spec beside it, named after it with `.spec.ts`. We'll read them from the simplest to the most involved.*

---

## Overview

A unit test runs one small piece of the app and checks its behavior, and a passing suite is our evidence that a change didn't break anything it covers. `ng test` builds every `.spec.ts` file and runs it with **Vitest** in Node.js, with **jsdom** standing in for the browser's DOM. A spec groups tests with `describe`, names each `it` as a sentence about behavior, and asserts with `expect` and a matcher, following arrange, act, assert. **`TestBed`** is a small Angular environment built fresh for each test: `TestBed.inject()` gets a service, and `TestBed.createComponent()` renders a component so we can query and click its real DOM. Because the app is zoneless, nothing renders until change detection runs, so we `await fixture.whenStable()` after creating a component and after every change. HTTP code is tested with `provideHttpClientTesting()`, which keeps requests in memory for `HttpTestingController` to check and answer. When a dependency shouldn't be part of the test, such as a service that calls the network, a **test double** takes its place, supplied to `TestBed` with `{ provide, useValue }`.

---

## Running the Tests

In a terminal in this folder:

```bash
ng test
```

*Building every spec file and running it with Vitest, then watching for changes.*

`ng test` builds the specs much as `ng build` builds the app, then hands them to **Vitest**, the test runner Angular CLI projects use by default. Vitest runs them in Node.js, not in a browser; a library called **jsdom** provides a simulated `document`, so components can still render and be clicked. The run ends with a summary:

```text
 Test Files  5 passed (5)
      Tests  16 passed (16)
```

*All 16 tests in the 5 spec files pass.*

`ng test` keeps running and reruns the tests whenever we save a file, so we can leave it open while we explore. Press **Ctrl+C** to stop it. To run the tests once and exit, as a build pipeline would, use `ng test --watch=false`.

The summary doesn't name the tests that passed. To see every test by name, ask for the verbose reporter:

```bash
ng test --watch=false --reporters verbose
```

*Running once and listing every test as it passes.*

```text
 ✓ |course-catalog| src/app/features/courses/seat-label.spec.ts > seatLabel > says Full when no seats are left 13ms
 ✓ |course-catalog| src/app/features/courses/seat-label.spec.ts > seatLabel > uses the singular for one seat 3ms
 ...
```

*Each test's full name: its file, its `describe` group, and its own name.*

Those names read as sentences, "seatLabel says Full when no seats are left". That's deliberate, and it's where we'll start.

---

## A First Spec: `seatLabel`

`src/app/features/courses/seat-label.ts` is a plain function, the easiest thing there is to test:

```typescript
export function seatLabel(seatsLeft: number): string {
  if (seatsLeft === 0) {
    return 'Full';
  }
  return seatsLeft === 1 ? '1 seat left' : `${seatsLeft} seats left`;
}
```

*The text the table shows for a course's remaining seats.*

Its spec, `seat-label.spec.ts`, has one test for each case the function handles:

```typescript
import { seatLabel } from './seat-label';

describe('seatLabel', () => {
  it('says Full when no seats are left', () => {
    expect(seatLabel(0)).toBe('Full');
  });

  it('uses the singular for one seat', () => {
    expect(seatLabel(1)).toBe('1 seat left');
  });

  it('uses the plural for several seats', () => {
    expect(seatLabel(12)).toBe('12 seats left');
  });
});
```

*Three tests, each calling the function with one input and checking the output.*

Three functions make up every spec:

- **`describe(name, fn)`** groups the tests for one thing, named after it.
- **`it(name, fn)`** is one test. Its name finishes a sentence that starts with the group's name, and states the behavior being checked.
- **`expect(actual)`** starts an assertion, and a **matcher** finishes it. `toBe` passes when the two values are identical.

None of them is imported. `tsconfig.spec.json` lists `vitest/globals` in its `types`, which makes Vitest's functions available in every spec.

`toBe` is right for strings, numbers and booleans. For objects and arrays we'll use **`toEqual`**, which compares contents rather than identity; we'll see it in the HTTP spec.

**Optional experiment:** with `ng test` running, open `seat-label.ts` and change `'1 seat left'` to `'1 seats left'`. The tests rerun, and one fails:

```text
 FAIL  |course-catalog| src/app/features/courses/seat-label.spec.ts > seatLabel > uses the singular for one seat
AssertionError: expected '1 seats left' to be '1 seat left' // Object.is equality
```

*The failure names the behavior, the value received, and the value expected.*

The test's name tells us *what* broke before we've read any code. Change the text back, and the run returns to green.

---

## Testing a Service: `Enrollments`

`enrollments.ts` remembers which courses we've enrolled in. It's a service built on signals, with one rule worth testing: enrolling twice in the same course counts once.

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

*A service with state and a rule, and no dependencies.*

`enrollments.spec.ts` gets the service from **`TestBed`**, Angular's test environment:

```typescript
describe('Enrollments', () => {
  let enrollments: Enrollments;

  beforeEach(() => {
    enrollments = TestBed.inject(Enrollments);
  });

  it('starts with no enrollments', () => {
    expect(enrollments.count()).toBe(0);
    expect(enrollments.isEnrolled(angular.id)).toBe(false);
  });

  it('enrolls in each course only once', () => {
    enrollments.enroll(angular);
    enrollments.enroll(angular);

    expect(enrollments.count()).toBe(1);
  });
});
```

*Part of the spec. `angular` is a `Course` defined at the top of the file.*

**`beforeEach`** runs before every test in its `describe`, so each test starts with its own service. **`TestBed.inject()`** asks the test's injector for the service, the way `inject()` does in the app, and because `TestBed` is rebuilt for every test, each test gets a **fresh instance**. That's why "starts with no enrollments" passes no matter which test ran before it: no test can see another's enrollments.

The tests follow one pattern: **arrange** (get the service), **act** (call `enroll()`), **assert** (check `count()`). Signals need nothing special: reading `count()` returns its current value, and a `computed()` is up to date as soon as it's read.

Why `TestBed.inject()` rather than `new Enrollments()`? For this service, `new` would work. But `CourseService` calls `inject(HttpClient)`, and `new CourseService()` throws `NG0203`, because `inject()` only works inside an injection context. `TestBed.inject()` works for every service, so it's the habit to keep.

---

## Testing HTTP: `CourseService`

`course-service.ts` makes the app's two requests:

```typescript
getAll() {
  return this.http
    .get<Course[]>(this.url)
    .pipe(map((courses) => [...courses].sort((a, b) => a.title.localeCompare(b.title))));
}

takeSeat(course: Course) {
  return this.http.put<Course>(`${this.url}/${course.id}`, { ...course, seatsLeft: course.seatsLeft - 1 });
}
```

*A GET whose result is sorted by title, and a PUT that sends the course back with one fewer seat.*

What's worth testing here is the service's own work: the URL and method of each request, the body it sends, and what it does with the response. The test shouldn't depend on a real server for any of that, so `course-service.spec.ts` swaps the network out:

```typescript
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
```

*Configuring `HttpClient` as the app does, then replacing its backend with the testing one.*

**`TestBed.configureTestingModule()`** configures the test's environment, the way `app.config.ts` configures the app. `provideHttpClient()` sets up the client, and **`provideHttpClientTesting()`**, which must come *after* it, replaces the part that sends requests with one that holds them in memory. **`HttpTestingController`** lets the test find those requests and answer them.

The GET test follows a request through its whole life:

```typescript
it('gets the courses sorted by title', () => {
  let result: Course[] = [];
  service.getAll().subscribe((courses) => (result = courses));

  const req = httpTesting.expectOne('http://localhost:8080/api/courses');
  expect(req.request.method).toBe('GET');

  req.flush([testing, angular]);

  expect(result).toEqual([angular, testing]);
});
```

*Subscribe, find the request, answer it, check what the subscriber received.*

1. **Subscribe.** HTTP observables are lazy: no subscription, no request.
2. **`expectOne(url)`** finds the one pending request to that URL, and fails the test if there's none or more than one.
3. **`req.request`** is the request the service built, so the test can check its `method`.
4. **`req.flush(body)`** answers with a `200` and that body. The answer arrives immediately, so the subscriber has already run on the next line.
5. **Check the result.** The server sent Testing Angular Apps first; the service's `map` sorted Angular Foundations ahead of it. `toEqual` compares the arrays' contents.

The PUT test matches on the method too, and checks the body:

```typescript
const req = httpTesting.expectOne({ method: 'PUT', url: 'http://localhost:8080/api/courses/101' });
expect(req.request.body.seatsLeft).toBe(2);
```

*The course had three seats; the service must send two.*

And the failure test answers with an error status:

```typescript
httpTesting
  .expectOne('http://localhost:8080/api/courses')
  .flush('Server error', { status: 500, statusText: 'Internal Server Error' });

expect(error?.status).toBe(500);
```

*Answering with a `500`, so the subscriber's `error` callback receives an `HttpErrorResponse`.*

Finally, `httpTesting.verify()` in **`afterEach`** runs after every test and fails it if a request was sent but never answered, catching code that makes a request the test didn't expect.

**Optional experiment:** in the GET test, change `service.getAll().subscribe((courses) => (result = courses));` to just `service.getAll();`. The test fails with `Expected one matching request for criteria "Match URL: http://localhost:8080/api/courses", found none.` The service built the observable, but without a subscriber nothing was sent. Put the `subscribe` back.

---

## Testing a Component: `CourseList`

`course-list.ts` loads the courses in `ngOnInit`, shows a summary and a row per course, and enrolls when **Enroll** is clicked:

```typescript
ngOnInit() {
  this.courseService.getAll().subscribe({
    next: (courses) => this.courses.set(courses),
    error: () => this.error.set('Could not load the courses. Is the Course API running?'),
  });
}

protected enroll(course: Course) {
  this.courseService.takeSeat(course).subscribe((updated) => {
    this.courses.update((courses) => courses.map((c) => (c.id === updated.id ? updated : c)));
    this.enrollments.enroll(updated);
  });
}
```

*Loading the list, and taking a seat on the server before recording the enrollment.*

A component's behavior is what it renders and what happens when the user acts, so `course-list.spec.ts` tests it the way a user would meet it: render it, read the DOM, click.

### A Test Double for the Service

The component injects `CourseService`, which sends real requests. The spec doesn't want those: they'd need the API running, the results would depend on the server's data that day, and enrolling would change that data. So it hands the component a **test double**, a stand-in object it controls:

```typescript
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
```

*A double for `CourseService`, provided in place of the real one, then the component rendered.*

The double goes in through `providers` as a **provider object**. A plain class in `providers` tells Angular to create that class; a provider object says what to hand out instead: `provide` names the dependency to replace, `CourseService`, and `useValue` gives a ready-made object. Every `inject(CourseService)` in this test now gets the double. Its methods return what the real ones would, observables made with `of()`, so the component can't tell the difference.

Each method is wrapped in **`vi.fn()`**, which makes it a **mock function**: it runs the function we give it and also records every call, so a test can check what the component asked for. `vi` is Vitest's toolkit, a global like `expect`, and `Mock` is its type, imported from `vitest`. The double is created inside `beforeEach`, so every test starts with mock functions that have recorded nothing.

`Enrollments` isn't replaced. It's a simple in-memory service with no network behind it, so the component test can use the real one.

### Rendering and `whenStable()`

`imports: [CourseList]` puts the component in the test environment, as a parent's `imports` would. `compileComponents()` is part of every generated component spec and does no harm. **`TestBed.createComponent()`** creates the component and returns a **`ComponentFixture`**: `fixture.nativeElement` is its host element, holding its rendered DOM.

Then comes **`await fixture.whenStable()`**. The app is **zoneless**: change detection is scheduled when something changes and runs shortly after, not in the middle of our code. So right after `createComponent()`, the template's plain elements exist but none of its bindings have run: the summary paragraph is empty, there are no rows, and `ngOnInit` hasn't been called. `whenStable()` waits until Angular has finished its pending work, after which the DOM shows two rows from the double.

### Querying the DOM

The rendering tests read the DOM with `querySelector` and `querySelectorAll`:

```typescript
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
```

*Reading each row's seat label and each button's `disabled` property, exactly as a user would see them.*

The tests never read `courses()` from the component. Those members are `protected`, so TypeScript wouldn't allow it, and the DOM is the better thing to check anyway: it's what the user sees, and it keeps the tests passing when the class's internals are refactored.

### Clicking

The click test acts as a user would, then checks both what the component asked for and what it now shows:

```typescript
it('enrolls in a course when Enroll is clicked', async () => {
  const button = el.querySelector('button') as HTMLButtonElement;

  button.click();
  await fixture.whenStable();

  expect(courseService.takeSeat).toHaveBeenCalledWith(courses[0]);
  expect(el.querySelector('.seats')?.textContent).toContain('2 seats left');
  expect(el.querySelector('.summary')?.textContent).toContain('Enrolled in 1 of 2 courses');
  expect(button.disabled).toBe(true);
});
```

*Clicking the first Enroll button, waiting for the view, then checking the call and the result.*

`click()` fires a real `click` event, which runs the template's `(click)` binding, so `enroll()` runs at once. **`toHaveBeenCalledWith`** checks that the double's `takeSeat` was called with the first course. The DOM, though, doesn't change until change detection runs, which is why the test waits for `whenStable()` again before reading it.

**Optional experiment:** comment out the `await fixture.whenStable();` line that follows `button.click()`. The test fails with `expected '3 seats left' to contain '2 seats left'`. The handler ran and `takeSeat` was called, so the `toHaveBeenCalledWith` line passed, but the template hadn't re-rendered yet. Restore the line.

### Testing the Failure Path

The last `describe` gives the component a double whose `getAll()` fails:

```typescript
providers: [{ provide: CourseService, useValue: { getAll: () => throwError(() => new Error('down')) } }],
```

*RxJS's `throwError()` creates an observable that fails as soon as it's subscribed to, as a failed request would.*

After rendering, the test checks that the `.error` paragraph says "Could not load the courses". Against a real server, that path is hard to reach on demand. With a double, it's one line.

**Optional experiment:** with the Course API running, delete the `providers: [{ provide: CourseService, useValue: courseService }],` line in the first `describe`. Four tests fail. "shows a row for each course" now reports `expected 5 to be 2`, because the real `CourseService` fetched the server's five courses, and the click test reports `expected "vi.fn()" to be called with arguments`, because the real service handled the click and the double was never used. Worse, that click took a real seat on the server. That's exactly what the double prevents. Restore the line, and restart the API to reset its data.

---

## The App Spec

`app.spec.ts` is the spec `ng new` generates for the root component, with one addition:

```typescript
await TestBed.configureTestingModule({
  imports: [App],
  providers: [{ provide: CourseService, useValue: { getAll: () => of([]) } }],
}).compileComponents();
```

*The root component renders `CourseList`, so its spec supplies a double that returns no courses.*

`App` renders `<app-course-list />`, so rendering it also renders the list, which would ask the real `CourseService` for courses. The double, which needs only `getAll()`, keeps the root component's test off the network too. Its tests check that the app creates, and that the `<h1>` says "Course Catalog".

---

## Key Takeaways

- `ng test` builds every `.spec.ts` file and runs it with Vitest in Node.js, with jsdom as the DOM. It watches for changes; `--watch=false` runs once.
- A spec is `describe` groups of `it` tests, each asserting with `expect` and a matcher. Test names read as sentences about behavior, and a failure reports that sentence.
- `TestBed.inject()` gets a fresh service for every test, and works for services that `inject()` their own dependencies.
- `provideHttpClient()` followed by `provideHttpClientTesting()` keeps requests in memory. `HttpTestingController` finds them with `expectOne()`, answers them with `flush()`, and `verify()` catches requests left unanswered.
- A component test renders with `TestBed.createComponent()`, reads the DOM through `fixture.nativeElement`, and acts with real events such as `click()`.
- In a zoneless app, `await fixture.whenStable()` after creating the component and after every change, before reading the DOM.
- A test double supplied with `{ provide, useValue }` replaces a dependency the test shouldn't rely on. `vi.fn()` records calls for `toHaveBeenCalledWith()`, and `throwError()` makes the failure path easy to test.
