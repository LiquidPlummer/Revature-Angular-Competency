# HttpClient

In this lab we'll move a course catalog's data from a hardcoded array to a real server, the **Course API**. The app will list, add, edit and delete courses over HTTP, shape a response before using it, and cope when a request fails. We'll cover `provideHttpClient()`, `HttpClient`'s `get<T>()`, `post()`, `put()` and `delete()`, `subscribe()`, `toSignal()`, and `pipe()` with the `map` and `catchError` operators.

## Prerequisites

| Software | Required Version |
|---|---|
| Node.js | ^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0 |
| Angular CLI | 22.3.x |
| TypeScript | >=6.0.0 <6.1.0 |
| RxJS | ^6.5.3 \|\| ^7.4.0 |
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

The Course API is in the `Course API` folder at the root of the course materials. Open a terminal there and run:

```bash
./mvnw spring-boot:run
```

*Building and starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

The first run takes a minute or two while dependencies download. The API is ready when the log shows `Tomcat started on port 8080`. Leave this terminal running for the whole lab; **Ctrl+C** stops the server.

The API keeps its data in memory, so **restarting it resets the catalog** to its five starting courses. Its `README.md` lists every endpoint.

### Getting the Project Running

In a second terminal, from this lab's folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open <http://localhost:4200>, and open the browser's dev tools (**F12**). We'll use two tabs there: **Console**, and **Network**, filtered to **Fetch/XHR** so it lists only the app's requests.

## Where We're Starting From

The page shows a **Course Catalog** heading, a table of three courses with **Take a seat** and **Delete** buttons, and an **Add a Course** form underneath. Everything works: adding, taking a seat and deleting all update the table. But reload the page, and every change is gone, because the data lives in the browser's memory.

- **`Course`** and **`NewCourse`** (`src/app/course.ts`) describe a course. A `NewCourse` has every field except `id`, which whoever stores the course assigns.
- **`CourseService`** (`src/app/course-service.ts`) holds the courses in a private array, seeded from a hardcoded `CATALOG`, with `getAll()`, `create()`, `update()` and `remove()` methods.
- **`CourseList`** (`src/app/course-list/`) keeps the courses it shows in a `courses` signal. Its `load()` method copies the service's courses into that signal, and the add, take-a-seat and delete handlers each call the service and then `load()`.
- **`CourseForm`** (`src/app/course-form/`) holds the form fields in signals bound with `[(ngModel)]`, and emits a `NewCourse` through its `save` output when **Add course** is clicked.

Our job is the service and the code that calls it. The components' templates stay as they are.

## Guided Walkthrough

### Step 1: Meet the Course API

With the API running, open <http://localhost:8080/api/courses> in a new browser tab. The browser shows the catalog as JSON: five courses, each with the same fields as our `Course` interface. Our app shows only three, because they come from `CATALOG`.

The endpoints we'll use:

| Request | Does |
|---|---|
| `GET /api/courses` | Lists every course. |
| `POST /api/courses` | Creates a course from the body, and responds with it, including its new `id`. |
| `PUT /api/courses/{id}` | Replaces a course with the body, and responds with the updated course. |
| `DELETE /api/courses/{id}` | Removes a course, and responds with no body. |

*The four Course API endpoints this lab calls.*

### Step 2: Configure `HttpClient`

**`HttpClient`** is Angular's service for HTTP requests. In Angular 22 it's available to `inject()` with no setup, but its configuration lives in the app's providers, so we register it there.

In `src/app/app.config.ts`, add the import:

```typescript
import { provideHttpClient } from '@angular/common/http';
```

*`HttpClient` and everything related to it comes from `@angular/common/http`.*

And add it to the providers:

```typescript
providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes), provideHttpClient()],
```

*Registering `HttpClient` for the whole app.*

Save. Nothing changes on screen; we haven't asked for anything yet.

### Step 3: Fetch the Catalog

In `src/app/course-service.ts`, replace the `@angular/core` import at the top with these two lines:

```typescript
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
```

*Importing `HttpClient`, and `inject` to get it.*

Then add two fields at the top of the class, above `private courses`:

```typescript
private http = inject(HttpClient);
private url = 'http://localhost:8080/api/courses';
```

*Injecting `HttpClient`, and keeping the API's address in one place.*

Now replace `getAll()`:

```typescript
getAll() {
  return this.http.get<Course[]>(this.url);
}
```

*Describing a GET request for the whole catalog.*

Save. The build fails:

```
TS2345: Argument of type 'Observable<Course[]>' is not assignable to parameter of type 'Course[]'.
```

*The build error in `course-list.ts`, where `load()` passes `getAll()` to `courses.set()`.*

`get()` doesn't return the courses. It can't: they're on a server, and the response will take time to arrive. It returns an **observable**, an object that will deliver the response when it arrives. The type parameter, `<Course[]>`, says what the response body will be, so the observable is an `Observable<Course[]>`.

`CourseList` still treats `getAll()` as an array. To get the courses out of an observable, we **subscribe** to it, passing a function to run when the value arrives. In `src/app/course-list/course-list.ts`, replace the body of `load()`:

```typescript
private load() {
  this.courseService.getAll().subscribe((courses) => this.courses.set(courses));
}
```

*Sending the request, and putting the courses into the signal when the response arrives.*

Save. The table now has five courses, and the Network tab shows a `courses` request with status `200`. Click it and open **Response** to see the JSON exactly as it arrived.

A word on `<Course[]>`: it's a promise we make to the compiler, not a check. Nothing verifies at runtime that the server's JSON matches `Course`. If the server renamed a field, the app would still compile, and the field would quietly be `undefined`. Keeping the interface in step with the API is our job.

Now try **Take a seat** on any course. The count doesn't change. The service's `update()` still changes its private array, but `load()` now fetches from the server, which never heard about it. The next two steps move the other methods to the API.

### Step 4: Create Courses with POST

In `course-service.ts`, replace `create()`:

```typescript
create(course: NewCourse) {
  return this.http.post<Course>(this.url, course);
}
```

*Describing a POST request whose body is the new course. The response is the created course.*

`post()` takes the body as its second argument. `HttpClient` converts it to JSON and sets the `Content-Type` header for us.

Save. It compiles, because `CourseList.add()` never used the return value. Fill in a title and an instructor, click **Add course**, and watch the Network tab. Nothing happens. No `POST`, no error.

Observables are **lazy**: `post()` only *describes* a request, and the request is sent when something subscribes. `add()` calls `create()` and throws the observable away. That's the most common HTTP bug in Angular, and the Network tab is where to catch it.

In `course-list.ts`, replace `add()`:

```typescript
protected add(course: NewCourse) {
  this.courseService.create(course).subscribe((created) => {
    console.log('Created course', created.id);
    this.load();
  });
}
```

*Sending the POST, then logging the new id and reloading the list once the server has the course.*

`load()` moves inside the function we pass to `subscribe()`. Outside it, `load()` would run straight away, possibly fetching the list before the server had stored the new course. Inside, it runs once the response arrives.

Save, and add a course with a title and an instructor. The Console shows `Created course 106`: the server assigned the id. The new course appears in the table, and the Network tab shows a `POST` with status `201`, followed by a `GET` for the list. Reload the page: the course is still there, because the server has it now.

### Step 5: Update and Delete

`PUT` and `DELETE` follow the same pattern. In `course-service.ts`, replace `update()` and `remove()`:

```typescript
update(course: Course) {
  return this.http.put<Course>(`${this.url}/${course.id}`, course);
}

remove(id: number) {
  return this.http.delete<void>(`${this.url}/${id}`);
}
```

*Replacing a course, and removing one. Both build the URL from the course's id.*

The API responds to a delete with `204 No Content`, so there's no body to type; `<void>` says so.

In `course-list.ts`, subscribe in both handlers:

```typescript
protected takeSeat(course: Course) {
  this.courseService
    .update({ ...course, seatsLeft: course.seatsLeft - 1 })
    .subscribe(() => this.load());
}

protected remove(course: Course) {
  this.courseService.remove(course.id).subscribe(() => this.load());
}
```

*Sending each request, then reloading the list when it completes.*

Save. **Take a seat** on Angular Foundations lowers its seats from 3 to 2, with a `PUT` and then a `GET` in the Network tab. **Delete** the course we added, and it disappears after a `DELETE` with status `204`.

The service no longer uses its own data. Delete the `CATALOG` constant and the `courses` and `nextId` fields from `course-service.ts`. The service now holds no courses at all: it only knows how to ask the server for them.

### Step 6: Shape the Response with `map`

The API lists courses by id. Let's list them by title instead, and do it in the service, so every caller gets them in that order.

An observable's value can be transformed before it reaches the subscriber. **`pipe()`** takes one or more **operators**, functions from the RxJS library that each produce a new observable from the one before. **`map`** transforms each value the observable emits, like an array's `map()`, applied to the stream.

In `course-service.ts`, import it:

```typescript
import { map } from 'rxjs';
```

*RxJS operators are imported from `rxjs`.*

And update `getAll()`:

```typescript
getAll() {
  return this.http
    .get<Course[]>(this.url)
    .pipe(map((courses) => [...courses].sort((a, b) => a.title.localeCompare(b.title))));
}
```

*Sorting the catalog by title before any subscriber receives it.*

The HTTP observable emits one value, the whole array, so `map` runs once and returns a sorted copy. Inside it, ordinary array methods do the work.

Save. The table now starts with Accessible Web Design and ends with TypeScript Deep Dive. `CourseList` didn't change at all.

### Step 7: A Summary with `toSignal()`

Let's add a line under the heading saying how many courses still have seats.

First the data. In `course-service.ts`, add a method that builds on `getAll()`:

```typescript
getOpenCount() {
  return this.getAll().pipe(
    map((courses) => courses.filter((course) => course.seatsLeft > 0).length),
  );
}
```

*Turning the catalog into a single number: how many courses have seats left.*

`App` only needs to show that number, so instead of subscribing and setting a signal by hand, we'll let **`toSignal()`** do both. It subscribes to an observable and gives us a signal holding its latest value.

In `src/app/app.ts`, update the imports and the class:

```typescript
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CourseList } from './course-list/course-list';
import { CourseService } from './course-service';
```

*The imports `App` needs: `inject` and the service, plus `toSignal` from Angular's RxJS interop package.*

```typescript
export class App {
  private courseService = inject(CourseService);

  protected openCount = toSignal(this.courseService.getOpenCount(), { initialValue: null });
}
```

*Subscribing to the count, and exposing it as a signal that is `null` until the response arrives.*

Until the response arrives, the signal holds its **`initialValue`**. `toSignal()` must be called in an injection context, like `inject()`; a field initializer is one.

In `src/app/app.html`, below the heading:

```html
@if (openCount() !== null) {
  <p>{{ openCount() }} courses have seats left.</p>
}
```

*Showing the line once the count has arrived.*

Save. The page reads "4 courses have seats left." (Testing Angular Apps is full.)

Now add a course with 20 seats. It appears in the table, but the summary still says 4. `toSignal()` subscribed once, when `App` was created; that request completed, and nothing asks again. The table stays current because `CourseList` calls `load()`, sending a new request, after every change. Reload the page and the count catches up.

### Step 8: Handle Failed Requests

So far, every request has succeeded. Let's see what happens when one doesn't.

Stop the Course API with **Ctrl+C**, and reload the app. The table says "No courses yet.", which is wrong: there are courses, we just can't reach them. And the Console fills with red `ERROR` lines.

When a request fails, its observable emits an **error** instead of a value. Most of those `ERROR` lines come from `App`: when the observable given to `toSignal()` fails, the signal **throws** the error every time it's read, so each render of `App` fails.

**`catchError`** handles a failure inside the pipe. It receives the error and returns a replacement observable, so the stream ends normally. In `app.ts`, import it along with `of`:

```typescript
import { catchError, of } from 'rxjs';
```

*Importing the operator, and the function that creates the replacement observable.*

And use it:

```typescript
protected openCount = toSignal(
  this.courseService.getOpenCount().pipe(catchError(() => of(null))),
  { initialValue: null },
);
```

*Replacing a failed count with `null`, so the summary line simply stays hidden.*

**`of(null)`** creates an observable that emits `null` and completes.

The list needs a different treatment. Hiding the problem would leave "No courses yet." on screen, so it should say what went wrong. `subscribe()` can take an **observer**, an object with a handler for each outcome: `next` for a value, and `error` for a failure.

In `course-list.ts`, add a signal for the message, below `courses`:

```typescript
protected message = signal('');
```

*A message for the user, empty when there's nothing to report.*

And update `load()`:

```typescript
private load() {
  this.courseService.getAll().subscribe({
    next: (courses) => this.courses.set(courses),
    error: () => this.message.set('Could not load courses. Is the Course API running?'),
  });
}
```

*Filling the list on success, and explaining the problem on failure.*

In `course-list.html`, show the message at the top:

```html
@if (message()) {
  <p>{{ message() }}</p>
}
```

*Showing the message only when there is one.*

Save, with the API still stopped. The page reads "Could not load courses. Is the Course API running?", the summary line is gone, and the `ERROR` lines have stopped. The only red lines left are the browser's own, reporting the requests it couldn't complete.

Start the API again, wait for `Tomcat started`, and reload. Everything is back.

### Step 9: Show the Server's Error

A server can also answer, but refuse. Clear the **Title** and **Instructor** fields, click **Add course**, and watch the Network tab: the `POST` comes back `400 Bad Request`. Nothing changes on the page, and the Console shows an uncaught `HttpErrorResponse`, because `add()` has no `error` handler.

The error a failed request emits is an **`HttpErrorResponse`**. Its `status` is the HTTP status code, and its `error` property holds the body the server sent. Click the failed request and open **Response** to see the Course API's body:

```json
{
  "message": "Validation failed",
  "errors": {
    "title": "must not be blank",
    "instructor": "must not be blank"
  }
}
```

*The Course API's response to a course with blank fields.*

In `course-list.ts`, import the type:

```typescript
import { HttpErrorResponse } from '@angular/common/http';
```

*The type of the error a failed request emits.*

And replace `add()`:

```typescript
protected add(course: NewCourse) {
  this.courseService.create(course).subscribe({
    next: (created) => {
      console.log('Created course', created.id);
      this.message.set('');
      this.load();
    },
    error: (error: HttpErrorResponse) => {
      if (error.status === 400) {
        const fields: Record<string, string> = error.error.errors;
        const problems = Object.entries(fields).map(([field, problem]) => `${field} ${problem}`);
        this.message.set(`Not saved: ${problems.join(', ')}.`);
      } else {
        this.message.set('Could not add the course.');
      }
    },
  });
}
```

*Turning the server's field errors into a message, and clearing it after a successful add.*

`error.error.errors` is the `errors` object from that body. `HttpClient` can't know its shape, so we declare it as `Record<string, string>`, an object whose keys and values are strings.

Save, and click **Add course** with both fields empty. The page reads something like "Not saved: instructor must not be blank, title must not be blank." Fill them in and add again: the course appears, and the message clears.

When we're done, restart the Course API to put the catalog back the way it started.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: Look Up a Course by Id

The API also answers `GET /api/courses/{id}` with a single course, or `404` if there's no such course. Add a `getById(id: number)` method to `CourseService`, and a small **Find a course** section to `CourseList`: a number input bound with `[(ngModel)]` and a **Find** button. Show the course's title and instructor when it exists. When it doesn't, show the server's own explanation: open the failed request's **Response** in the Network tab, find the field that says which id was missing, and display it from the `HttpErrorResponse`.

### Exercise 2: Already Gone

Open the app in two browser tabs. In the first, delete a course. In the second, which still lists it, click **Take a seat** on that course, and then **Delete**. Watch the Network tab and the Console in the second tab, and work out what the server answered. Then handle it: when either action fails because the course no longer exists, show "That course no longer exists." and reload the list. Any other failure should show a different message.

### Exercise 3: Only Courses with Seats

Add an **Only courses with seats** checkbox above the table, bound with `[(ngModel)]` to a signal in `CourseList`. Give `CourseService` a `getOpen()` method that uses `map` to return only courses with seats left, still sorted by title. When the box is checked, the list should come from `getOpen()`, and when it's unchecked, from `getAll()`. Make sure taking the last seat in a course removes it from the filtered list straight away.
