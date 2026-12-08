# Testing

In this lab we'll write the unit tests for a small, finished course catalog: a service that loads and removes courses over HTTP, and a list component that shows them with a **Remove** button on each row. We'll cover running tests with `ng test`, spec anatomy with `describe`, `it`, `expect` and `beforeEach`, getting a service with `TestBed.inject()`, testing HTTP calls with `provideHttpClientTesting()` and `HttpTestingController`, rendering a component with `TestBed` and a `ComponentFixture`, querying its DOM, clicking a button, waiting with `whenStable()`, and replacing a service with a test double supplied through `providers`.

## Prerequisites

| Software | Required Version |
|---|---|
| Node.js | ^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0 |
| Angular CLI | 22.3.x |
| TypeScript | >=6.0.0 <6.1.0 |
| RxJS | ^6.5.3 \|\| ^7.4.0 |
| Vitest | ^5.0.0 (installed with the project) |
| JDK | 21 or later, for the Course API |

Check what's installed:

```bash
node --version
ng version
java -version
```

*Confirming the Node.js, Angular CLI and Java versions.*

If the Angular CLI isn't installed, or `ng version` reports an older major version, install the current one globally:

```bash
npm install -g @angular/cli
```

*Installing (or upgrading) the Angular CLI globally.*

### Starting the Course API

The tests we write won't need a server, but the app does, and one step shows what happens when a test talks to the real one. The Course API is in the `Course API` folder at the root of the course materials. Open a terminal there and run:

```bash
./mvnw spring-boot:run
```

*Building and starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

It's ready when the log shows `Tomcat started on port 8080`. It keeps its data in memory, so **restarting it resets the catalog** to its five starting courses.

### Getting the Project Running

In a second terminal, from this lab's folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open <http://localhost:4200>.

## Where We're Starting From

The app is finished. The page shows a **Course Catalog** heading, the line "Courses: 5", and a table of the five courses from the Course API, in order of start date, each with a **Remove** button. Clicking **Remove** deletes that course on the server and takes its row out of the table. (Restart the API to bring it back.)

- **`Course`** (`src/app/course.ts`) describes a course.
- **`CourseService`** (`src/app/course-service.ts`) has three methods. `getAll()` sends a GET to `http://localhost:8080/api/courses` and sorts the result by start date; `remove(id)` sends a DELETE for one course; and `sortByStartDate(courses)` does the sorting, returning a new array.
- **`CourseList`** (`src/app/course-list/`) loads the courses in `ngOnInit`, shows the count in a paragraph with the class `count`, and shows one table row per course. Its `remove()` calls the service, then filters the course out of its `courses` signal. If loading fails, it shows a message in a paragraph with the class `error`.

What's missing is the tests. `ng generate` created a spec file beside the service and the component, and both have been emptied down to a bare `describe` block. (The root component's `app.spec.ts` has been removed.) Filling those two files is the lab.

## Guided Walkthrough

### Step 1: Run the Empty Specs

Open a third terminal in this lab's folder, and run the tests once:

```bash
ng test --watch=false
```

*Building the spec files and running them once with Vitest.*

Both files fail, without a single test having run. Among the messages:

```text
 FAIL  |testing-lab| src/app/course-service.spec.ts > CourseService
Error: No test found in suite CourseService
 FAIL  |testing-lab| src/app/course-list/course-list.spec.ts > CourseList
Error: No test found in suite CourseList
```

*Vitest treats a `describe` with no tests in it as a failure.*

`|testing-lab|` is the project's name, which Vitest puts in front of every file; the excerpts in the rest of this lab leave it out.

That's a useful rule: a spec someone forgot to write shows up as red, not as a quiet pass. From now on we'll leave the tests running in watch mode, so they rerun every time we save:

```bash
ng test
```

*Running the tests and watching for changes. Press Ctrl+C to stop.*

### Step 2: Test a Service Method

We'll start with the simplest thing in the app to test: `sortByStartDate()`. It takes an array and returns it sorted, with no HTTP involved.

A test needs data, so first we'll define two courses. Replace the contents of `src/app/course-service.spec.ts` with:

```typescript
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

const typescript: Course = {
  id: 102,
  title: 'TypeScript Deep Dive',
  instructor: 'Priya Raman',
  startDate: '2027-02-08',
  tuition: 950,
  seatsLeft: 12,
};

describe('CourseService', () => {
  it('sorts courses by start date', () => {
    const service = TestBed.inject(CourseService);

    expect(service.sortByStartDate([typescript, angular])).toEqual([angular, typescript]);
  });
});
```

*Two test courses, and a test that passes them in the wrong order and expects them back in the right one.*

`describe` names the thing under test, and `it` names one behavior, so the test reads as "CourseService sorts courses by start date". `TestBed.inject()` gets the service from Angular's test injector, the same way `inject()` does in the app. We don't import `describe`, `it` or `expect`: Vitest makes them available in every spec.

Save. The service's spec now passes: `✓` for the file, while `course-list.spec.ts` still fails.

**Try it:** change `toEqual` to `toBe` and save. The test fails:

```text
AssertionError: expected [ Array(2) ] to be [ Array(2) ] // Object.is equality
```

*`toBe` asks whether the two values are the same object.*

Vitest even notes that the arrays serialize to the same string. They have the same contents, but they're two different arrays, and `toBe` compares identity. For objects and arrays, `toEqual` is the matcher that compares contents. Change it back.

### Step 3: Add a Second Test with `beforeEach`

A sort that reorders the caller's own array would be a nasty surprise, since `CourseList` would find its data changing under it. `sortByStartDate()` copies the array before sorting, and we'll pin that behavior down with a test.

Both tests need the service, so we'll move getting it into **`beforeEach`**, which runs before every test in its `describe`. Replace the `describe` block with:

```typescript
describe('CourseService', () => {
  let service: CourseService;

  beforeEach(() => {
    service = TestBed.inject(CourseService);
  });

  it('sorts courses by start date', () => {
    expect(service.sortByStartDate([typescript, angular])).toEqual([angular, typescript]);
  });

  it('leaves the original array unchanged', () => {
    const courses = [typescript, angular];

    service.sortByStartDate(courses);

    expect(courses).toEqual([typescript, angular]);
  });
});
```

*Getting a fresh service before every test, and checking that the array we pass in keeps its order.*

The second test follows the usual shape: **arrange** an array, **act** by calling the method, **assert** on the result. Save; both pass.

**Try it:** in `src/app/course-service.ts`, change `return [...courses].sort(` to `return courses.sort(`, which sorts the caller's array in place. Save. "sorts courses by start date" still passes, but "leaves the original array unchanged" fails with `expected [ Array(2) ] to deeply equal [ Array(2) ]`, and the diff underneath shows the titles in the wrong order. This is the kind of regression tests exist to catch: the change looks harmless, and the first test can't see it. Put the `[...courses]` back.

### Step 4: Set Up HTTP Testing

The service's other two methods send requests. We don't want a test to depend on a running server, so we'll replace the part of `HttpClient` that sends requests with a testing backend that keeps them in memory, where the test can inspect and answer them.

Add these imports at the top of `course-service.spec.ts`:

```typescript
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
```

*The HTTP client's provider, plus the testing backend and its controller.*

Then update the top of the `describe` block:

```typescript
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
```

*Configuring the test's providers, getting the controller, and checking after every test that no request was left unanswered.*

`TestBed.configureTestingModule()` sets up the test's providers, the way `app.config.ts` does for the app. The order matters: `provideHttpClientTesting()` must come **after** `provideHttpClient()`, because it replaces the backend that `provideHttpClient()` set up. `afterEach` runs after every test, and `verify()` fails the test if it sent a request that nothing answered.

Save. Both tests still pass; neither sends a request.

### Step 5: Test the GET

Add a test inside the `describe` block, after the other two:

```typescript
it('gets the courses from the API, sorted by start date', () => {
  let result: Course[] = [];
  service.getAll().subscribe((courses) => (result = courses));

  const req = httpTesting.expectOne('http://localhost:8080/api/courses');
  expect(req.request.method).toBe('GET');

  req.flush([typescript, angular]);

  expect(result).toEqual([angular, typescript]);
});
```

*Subscribing, finding the request, answering it with unsorted courses, and checking that the subscriber received them sorted.*

Taking it in order: we subscribe, because an HTTP observable sends nothing until something does. **`expectOne()`** finds the one pending request to that URL, failing the test if there isn't exactly one, and returns it. `req.request` is the request the service built, so we can check its method. **`flush()`** answers the request with that body, and the answer is delivered immediately, so by the next line `result` holds what the subscriber received. The server's order was wrong; the service's `map` put it right.

Save; three tests pass.

**Try it:** change the subscribe line to just `service.getAll();` and save. The test fails with `Expected one matching request for criteria "Match URL: http://localhost:8080/api/courses", found none.` Without a subscriber, the observable never sent its request. Restore the line.

### Step 6: Test the DELETE

Add one more service test:

```typescript
it('removes a course with a DELETE', () => {
  let removed = false;
  service.remove(101).subscribe(() => (removed = true));

  const req = httpTesting.expectOne({ method: 'DELETE', url: 'http://localhost:8080/api/courses/101' });
  req.flush(null);

  expect(removed).toBe(true);
});
```

*Matching on both method and URL, answering with an empty body, and checking that the subscriber was told it worked.*

Given an object, `expectOne()` matches the method as well as the URL, so a service that sent a GET to this URL by mistake would fail. The API answers a DELETE with no body, so the test flushes `null`. Save: four tests pass, and the service is covered.

### Step 7: Render the Course List

Now the component. A component test renders it with **`TestBed`**, then checks what a user would see. Replace the contents of `src/app/course-list/course-list.spec.ts` with:

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseList } from './course-list';

describe('CourseList', () => {
  let fixture: ComponentFixture<CourseList>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseList],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseList);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows a row for each course', () => {
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
  });
});
```

*Rendering the component, then counting the rows in its table.*

`imports` puts the component in the test environment, just as a parent component's `imports` would. **`TestBed.createComponent()`** creates it and returns a **`ComponentFixture`**, and `fixture.nativeElement` is the element it rendered into, which we can query like any DOM. **`await fixture.whenStable()`** waits for Angular to finish rendering, which we'll look at more closely in the next step.

Save. With the Course API running, the test fails:

```text
AssertionError: expected 5 to be 2 // Object.is equality
```

*The component rendered five rows, not two. If we removed a course in the browser earlier, the number is lower.*

We never gave the component any courses, so it used the real `CourseService`, which sent a real request to the real API, and got the server's courses back. The test's result depends on whether a server is running and what data it holds, and with the API stopped it fails differently again. A unit test shouldn't work that way.

### Step 8: Replace the Service with a Test Double

The fix is a **test double**: an object that stands in for `CourseService`, returning data the test chooses. Update the imports at the top of `course-list.spec.ts`:

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import type { Mock } from 'vitest';
import { Course } from '../course';
import { CourseService } from '../course-service';
import { CourseList } from './course-list';
```

*Adding `of` to build observables, the `Mock` type, the `Course` model and the service class.*

Add the test data below the imports:

```typescript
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
    id: 102,
    title: 'TypeScript Deep Dive',
    instructor: 'Priya Raman',
    startDate: '2027-02-08',
    tuition: 950,
    seatsLeft: 12,
  },
];
```

*The two courses the double will hand to the component.*

Then update the start of the `describe` block to create the double and provide it:

```typescript
describe('CourseList', () => {
  let fixture: ComponentFixture<CourseList>;
  let el: HTMLElement;
  let courseService: { getAll: Mock; remove: Mock };

  beforeEach(async () => {
    courseService = {
      getAll: vi.fn(() => of(courses)),
      remove: vi.fn(() => of(null)),
    };

    await TestBed.configureTestingModule({
      imports: [CourseList],
      providers: [{ provide: CourseService, useValue: courseService }],
    }).compileComponents();
```

*A double with the two methods the component calls, supplied in place of the real service.*

That entry is a **provider object**. A plain class in `providers` tells Angular to create that class; a provider object says what to hand out instead: `provide` names the dependency to replace, `CourseService`, and `useValue` is a ready-made object. Every `inject(CourseService)` in this test now gets our double. Its methods return what the real ones would, observables, built with `of()`. Wrapping each in **`vi.fn()`** makes it a **mock function**, which also records its calls; we'll use that in step 10. Creating the double inside `beforeEach` gives every test a fresh one.

Save. The test passes: two rows, from our data, with no network involved.

**Try it:** comment out the `await fixture.whenStable();` line at the end of `beforeEach` and save. The test fails with `expected +0 to be 2`. Right after `createComponent()`, the template's plain elements exist, but its bindings and its `@for` haven't run yet: there are no rows, and `ngOnInit` hasn't even been called. The app is zoneless, so change detection is scheduled to run shortly after, not straight away, and `whenStable()` is how a test waits for it. Restore the line.

### Step 9: Check What the Rows Show

Counting rows proves the list rendered, but not that it rendered the right things. Add two tests after the first:

```typescript
it('shows each course title and instructor', () => {
  const firstRow = el.querySelector('tbody tr');

  expect(firstRow?.textContent).toContain('Angular Foundations');
  expect(firstRow?.textContent).toContain('Dana Reyes');
});

it('shows how many courses there are', () => {
  expect(el.querySelector('.count')?.textContent).toContain('Courses: 2');
});
```

*Reading the first row's text and the count paragraph.*

`querySelector()` returns the first matching element, or `null`, hence the `?.`. We use `toContain` rather than `toBe` for rendered text, because `textContent` includes whatever whitespace the template has around it. Notice what the tests don't do: read the component's `courses` signal. It's `protected`, so TypeScript wouldn't allow it, and the DOM is what the user actually sees.

Save; three component tests pass.

### Step 10: Click Remove

Last, the button. Add this test:

```typescript
it('removes a course when Remove is clicked', async () => {
  const button = el.querySelector('button') as HTMLButtonElement;

  button.click();
  await fixture.whenStable();

  expect(courseService.remove).toHaveBeenCalledWith(101);
  expect(el.querySelectorAll('tbody tr').length).toBe(1);
  expect(el.querySelector('.count')?.textContent).toContain('Courses: 1');
});
```

*Clicking the first row's Remove button, waiting for the view to update, then checking the call and the result.*

`click()` fires a real click event, which runs the template's `(click)` binding. **`toHaveBeenCalledWith(101)`** checks that the component asked the service to remove the right course, which only a mock function can tell us. The test is `async` because it waits for the view.

Save; it passes.

**Try it:** comment out the `await fixture.whenStable();` line after `button.click()` and save. The test fails with `expected 2 to be 1`, on the row count, not on `toHaveBeenCalledWith`. The click handler ran at once, so the service was called and the `courses` signal updated, but the DOM doesn't change until change detection runs. Every change in a component test needs a `whenStable()` before we read the DOM. Restore the line.

### Step 11: Run the Whole Suite

Stop the watcher with Ctrl+C, and run everything once with a report that names every test:

```bash
ng test --watch=false --reporters verbose
```

*Running the suite once and listing each test.*

All eight tests pass, each listed by its full name:

```text
 ✓ src/app/course-service.spec.ts > CourseService > sorts courses by start date
 ✓ src/app/course-service.spec.ts > CourseService > leaves the original array unchanged
 ✓ src/app/course-service.spec.ts > CourseService > gets the courses from the API, sorted by start date
 ✓ src/app/course-service.spec.ts > CourseService > removes a course with a DELETE
 ✓ src/app/course-list/course-list.spec.ts > CourseList > shows a row for each course
 ✓ src/app/course-list/course-list.spec.ts > CourseList > shows each course title and instructor
 ✓ src/app/course-list/course-list.spec.ts > CourseList > shows how many courses there are
 ✓ src/app/course-list/course-list.spec.ts > CourseList > removes a course when Remove is clicked

 Test Files  2 passed (2)
      Tests  8 passed (8)
```

*The finished suite: four service tests and four component tests.*

Read top to bottom, the names describe what the app does. Stop the Course API too, and run the suite again: it still passes, because no test depends on it.

## Optional Exercises

These are optional extra practice. Each one uses only what the walkthrough covered.

### Exercise 1: When Loading Fails

`CourseList` shows "Could not load the courses." when `getAll()` fails, and nothing tests that. Add a second `describe` block to `course-list.spec.ts` whose double's `getAll()` returns a failing observable, made with RxJS's `throwError(() => new Error('down'))`, and check that the `.error` paragraph appears with that message. Also check that the table has no rows.

### Exercise 2: When the Server Says No

Add a service test for a failed GET. Answer the request with `req.flush('Server error', { status: 500, statusText: 'Internal Server Error' })`, and check that the subscriber's `error` callback receives an `HttpErrorResponse` whose `status` is `500`.

### Exercise 3: Remove the Right Course

The click test only ever clicks the first button. Write one that clicks the **second** row's button, then checks that the service was asked to remove course `102`, and that the row left behind is Angular Foundations.

### Exercise 4: Test the Root Component

Create `src/app/app.spec.ts` with a test that renders `App` and checks that its `<h1>` says "Course Catalog". `App` renders `<app-course-list />`, so think about what the list will try to do when it renders, and give the test what it needs to keep that off the network.
