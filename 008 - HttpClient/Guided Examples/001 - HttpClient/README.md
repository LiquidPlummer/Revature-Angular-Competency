# HttpClient

This project is a course catalog that keeps its data on a server. It lists courses, adds and deletes them, shows a page for each course with a **Take a seat** button, and has an account page that only works when we're signed in. Every piece of data comes from the **Course API** over HTTP. Through it we'll explore observables and the ways to consume them, `HttpClient`'s request methods, handling failed requests, `httpResource()` and its loading and error states, and an interceptor that adds a login token to every request.

---

## Running the Project

| Tool | Version |
|---|---|
| Angular CLI | 22.3 |
| Angular | 22.3 |
| Node.js | 22.22.3 or later 22.x, 24.15 or later 24.x, or 26+ |
| npm | Installed with Node.js |
| TypeScript | 6.0 (installed with the project) |
| JDK | 21 or later, for the Course API |

*Versions this project was built and tested with. Supported Node.js versions for each Angular release are listed at `angular.dev/reference/versions`.*

This app needs two things running, each in its own terminal.

**The Course API.** From the `Course API` folder at the root of the course materials:

```bash
./mvnw spring-boot:run
```

*Starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

It's ready when the log shows `Tomcat started on port 8080`. Its `README.md` lists the endpoints. The API keeps its data in memory, so **restarting it resets the catalog** to five courses, which is a handy way to undo anything we change while exploring.

**The Angular app.** From this folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open `http://localhost:4200`, and open the browser's dev tools (**F12**). We'll use two tabs there: **Console**, and **Network**, filtered to **Fetch/XHR** so it shows only the app's requests. We see "Course Catalog", a line saying "4 courses have seats left.", a nav bar with a **Log in** button, and a list of five courses.

```
/courses        CourseList     features/courses/course-list/
/courses/:id    CourseDetail   features/courses/course-detail/
/account        Account        features/session/account/
```

*The pages. Two services, `CourseService` and `Session`, make the requests, and `authInterceptor` in `features/session/` sees every one of them.*

---

## Overview

Real data lives on a server, and `HttpClient` is how Angular talks to it. Its methods, `get()`, `post()`, `put()` and `delete()`, return **observables**: lazy descriptions of work that send nothing until something subscribes, so a `post()` nobody subscribes to silently never happens. An HTTP observable emits the response once and completes, or emits an `HttpErrorResponse`, whose `status` is `0` when no response arrived at all. We keep requests in a service and consume them in one of three ways: `subscribe()` for actions that change data, and `toSignal()` or the `async` pipe for data a component displays. `get<T>()` types the response for the compiler only; nothing checks it at runtime. For reads, `httpResource()` turns a request into signals, `value()`, `isLoading()` and `error()`, and fetches again when a signal in its URL changes; a template checks the error first, then loading, then the data. An **interceptor** is a function that sees every request on its way out. Requests are immutable, so one that adds a login token sends a copy made with `req.clone()`.

---

## Where `HttpClient` Comes From

**`HttpClient`** is Angular's service for HTTP. In Angular 22 it's provided in the root injector, so any service can `inject()` it with no setup. We still register it in `src/app/app.config.ts`, because that's where it's **configured**:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

*`provideHttpClient()` with one feature, `withInterceptors()`, which we'll come back to at the end.*

`provideHttpClient()` takes optional features, the way `provideRouter()` takes `withComponentInputBinding()`. Before Angular 22 it was required, so nearly every existing app has it.

The app runs on port 4200 and the API on port 8080. To the browser, those are different **origins**, and a page may call a server on another origin only if the server allows it. That rule is **CORS**, and the Course API allows `http://localhost:4200`, the address `ng serve` uses by default.

---

## The Course Service

Components in this app never build a URL. Every course request goes through `CourseService`, in `src/app/features/courses/course-service.ts`:

```typescript
@Service()
export class CourseService {
  private http = inject(HttpClient);

  readonly url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http.get<Course[]>(this.url);
  }

  create(course: NewCourse) {
    return this.http.post<Course>(this.url, course);
  }

  update(course: Course) {
    return this.http.put<Course>(`${this.url}/${course.id}`, course);
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
```

*The service's request methods, one for each kind of change the app makes. (It also has `getOpenCount()`, which we'll see next.)*

Each method maps onto an HTTP method: **`get()`** reads, **`post()`** creates, **`put()`** replaces, and **`delete()`** removes. For `post()` and `put()`, `HttpClient` turns the body into JSON and sets the `Content-Type` header. None of these methods sends anything. Each returns an **observable** that describes a request, and the request goes out only when something **subscribes**. The service leaves that to its callers, so each one can choose how to consume the result.

The type parameter in `get<Course[]>()` tells TypeScript what the response body is. The model is in `src/app/features/courses/course.ts`:

```typescript
export interface Course {
  id: number;
  title: string;
  instructor: string;
  startDate: string;
  tuition: number;
  seatsLeft: number;
}

export type NewCourse = Omit<Course, 'id'>;
```

*The course model. `NewCourse` is a course without an `id`, because the server assigns one.*

That type parameter is a promise to the compiler, not a check. Types don't exist when the app runs, and nothing verifies that the server's JSON matches `Course`. `startDate` is a `string` here because that's what arrives: JSON has no date type.

**Try it:** in the Network tab, click the `courses` request and open **Response**. That's exactly what the server sent, and what `Course[]` claims to describe.

---

## Observables: the Header's Course Count

The line "4 courses have seats left." comes from a request that emits one value and then completes. It starts in `CourseService`:

```typescript
getOpenCount() {
  return this.getAll().pipe(
    map((courses) => courses.filter((course) => course.seatsLeft > 0).length),
  );
}
```

*Transforming the response before anyone receives it.*

**`pipe()`** chains **operators**, functions from the RxJS library that each produce a new observable from the one before. **`map`** transforms each value the observable emits. An HTTP observable emits once, the whole array, so `map` runs once and turns the array into a number.

`App`, in `src/app/app.ts`, consumes that observable with **`toSignal()`**:

```typescript
protected openCount = toSignal(
  this.courseService.getOpenCount().pipe(catchError(() => of(null))),
  { initialValue: null },
);
```

*Subscribing, and holding the latest value in a signal. `null` means "nothing to show yet".*

`toSignal()` subscribes immediately, so this is the moment the request is sent, and it unsubscribes when the component is destroyed. Until the response arrives, the signal holds its **`initialValue`**. It has to be called in an injection context, such as this field initializer, just like `inject()`.

**`catchError`** handles a failure. It receives the error and returns a replacement observable, here **`of(null)`**, which emits `null` and completes. Without it, a failed request would make the signal **throw** every time the template read it. The template only shows the line when there's a count:

```html
@if (openCount() !== null) {
  <p class="summary">{{ openCount() }} courses have seats left.</p>
}
```

*Hiding the line while loading, and when the request failed.*

**Try it:** the Console shows two `GET http://localhost:8080/api/courses` lines at startup. One is this count, and the other is the course list. Each subscription sends its own request.

Notice that this count is loaded once. In a moment we'll add a course with seats, and the count won't change: `toSignal()` subscribed to one request, which completed. Data that must stay current needs a way to fetch again, which is what the course list does.

---

## The Course List: `httpResource()`

The course list in `src/app/features/courses/course-list/course-list.ts` doesn't use the service's `getAll()`. It uses **`httpResource()`**, which sends a GET request and exposes the result as signals:

```typescript
protected slow = signal(false);
protected courses = httpResource<Course[]>(
  () => (this.slow() ? `${this.courseService.url}?delay=2000` : this.courseService.url),
  { defaultValue: [] },
);
```

*A resource for the course list. The URL changes when the Slow server box is checked.*

A resource has `value()` (the body, or `defaultValue` until it arrives), `isLoading()`, `error()`, `hasValue()`, `status()`, and `reload()` to fetch again. It's built on `HttpClient`, so it uses the same configuration and interceptors. There's no subscribing: the request goes out as soon as the resource is created.

Its first argument is a **function** returning the URL. `httpResource()` tracks the signals that function reads, like `computed()`, and fetches again whenever one changes. Here it reads `slow`, so checking the box sends a new request to `?delay=2000`, an option of the Course API that waits two seconds before answering.

The template, `course-list.html`, handles each state:

```html
@if (courses.error()) {
  <p>Could not load courses.</p>
  <button (click)="courses.reload()">Try again</button>
} @else if (courses.isLoading()) {
  <p>Loading courses…</p>
} @else {
  <ul>
    @for (course of courses.value(); track course.id) {
      <li>
        <a [routerLink]="['/courses', course.id]">{{ course.title }}</a>
        ({{ course.instructor }})
        <button (click)="remove(course)">Delete</button>
      </li>
    } @empty {
      <li>No courses yet.</li>
    }
  </ul>
}
```

*Error, then loading, then the list, with `@empty` for a list that arrived empty.*

The order matters. In the error state, **reading `value()` throws** ("Resource is currently in an error state"), even with a `defaultValue`, so `error()` is checked first.

**Try it:**

1. Check **Slow server**. "Loading courses…" appears for two seconds, then the list. The Network tab shows a new request ending in `?delay=2000`. Uncheck it, and the list loads again from the plain URL.
2. Stop the Course API with **Ctrl+C** in its terminal, and reload the page. "Could not load courses." appears with a **Try again** button, and the header's count is gone, because its `catchError` replaced the failure with `null`. The Console shows the failed requests.
3. Start the API again, wait for `Tomcat started`, and click **Try again**. `reload()` sends the request again, and the list returns.

---

## Changing Data with `subscribe()`

Adding and deleting are actions that happen at a moment, on a click, and we need to react to the outcome. That's what **`subscribe()`** is for. In `course-list.ts`:

```typescript
this.courseService.create(course).subscribe({
  next: (created) => {
    console.log(`Created course ${created.id}`);
    this.title.set('');
    this.instructor.set('');
    this.problems.set([]);
    this.courses.reload();
  },
  error: (error: HttpErrorResponse) => {
    if (error.status === 400) {
      const fields: Record<string, string> = error.error.errors;
      this.problems.set(Object.entries(fields).map(([field, problem]) => `${field} ${problem}`));
    } else {
      this.problems.set(['The course could not be saved. Try again later.']);
    }
  },
  complete: () => console.log('Create request complete'),
});
```

*Creating a course, then refreshing the list on success, or showing what went wrong on failure.*

The object passed to `subscribe()` is an **observer** with up to three handlers. On success, `next` receives the response, here the created course with the `id` the server assigned, and then `complete` runs. On failure, `error` runs instead, and nothing else does.

The error is an **`HttpErrorResponse`**. Its `status` is the HTTP status code, or `0` if no response arrived at all. Its `error` property is the **body** the server sent with the failure. For invalid input, the Course API responds `400` with a body listing each invalid field:

```json
{
  "message": "Validation failed",
  "errors": { "title": "must not be blank", "instructor": "must not be blank" }
}
```

*The body of a `400` response, which the app reads as `error.error`.*

Deleting works the same way, without a response body:

```typescript
this.courseService.remove(course.id).subscribe({
  next: () => this.courses.reload(),
  error: () => this.problems.set([`Could not delete ${course.title}.`]),
});
```

*Deleting a course. The API responds `204 No Content`, so `next` receives `null`.*

**Try it:**

1. Click **Add** with both fields empty. Red lines appear, such as "title must not be blank": the server's validation messages, read from the response body. The Console shows the `POST`, but no "Create request complete", because a failed request never completes.
2. Type a title and an instructor, then click **Add**. The Console shows "Created course 106" (the next free id, so possibly higher) and "Create request complete", and the list reloads with the new course at the bottom. The header still says "4 courses have seats left.", even though the new course has 20 seats. That's the one-time `toSignal()` from earlier.
3. Click **Delete** next to the new course. The Network tab shows a `DELETE` request with status `204`, then a new `GET` for the list.

**Experiment: forget to subscribe.** In `remove()`, comment out the three lines from `.subscribe({` to `});`, leaving `this.courseService.remove(course.id)` on its own. Save, and click **Delete** on any course. Nothing happens, with no error anywhere, and the Network tab shows no `DELETE` at all. An observable that nobody subscribes to sends nothing. Undo the change and save.

---

## The Course Page: Reacting to the Route

Click **Angular Foundations**. `CourseDetail`, in `src/app/features/courses/course-detail/course-detail.ts`, receives the route's `:id` as an input and builds its resource from it:

```typescript
id = input.required<string>();

protected course = httpResource<Course>(() => `${this.courseService.url}/${this.id()}`);
protected notFound = computed(() => {
  const error = this.course.error();
  return error instanceof HttpErrorResponse && error.status === 404;
});
```

*Fetching the course named in the URL, and recognizing a "no such course" failure.*

The URL function reads `id()`, so when the router reuses this component for a different course, the input changes and the resource fetches the new course. `notFound` looks at the error's `status` to tell "this course doesn't exist" apart from "the server is unreachable", and the template shows a different message for each.

**Take a seat** sends a `PUT` with the seat count lowered by one, then reloads:

```typescript
protected takeSeat(course: Course) {
  this.courseService
    .update({ ...course, seatsLeft: course.seatsLeft - 1 })
    .subscribe(() => this.course.reload());
}
```

*Replacing the course on the server, then fetching it again. Passing a single function to `subscribe()` is shorthand for the `next` handler.*

**Try it:**

1. On Angular Foundations, click **Take a seat**. "Seats left: 3" becomes "Seats left: 2", after a `PUT` and a `GET` in the Network tab. Restarting the API puts it back.
2. Click **Next course** a few times. Each click changes only the parameter, so the component stays and a new `GET` goes out for each course. Testing Angular Apps has no seats left, so its button is disabled.
3. From State Management Patterns, click **Next course** once more, to course 106, the one we added and deleted. The API responds `404`, and the page says "No course 106".

### Unsubscribing from a Long-Lived Stream

HTTP observables complete on their own, so subscriptions to them need no cleanup. Not every observable ends, though. The constructor of `CourseDetail` subscribes to **`Router.events`**, which emits on every navigation for as long as the app runs:

```typescript
constructor() {
  inject(Router)
    .events.pipe(takeUntilDestroyed())
    .subscribe((event) => {
      if (event instanceof NavigationEnd) {
        console.log(`CourseDetail saw a navigation to ${event.url}`);
      }
    });
}
```

*Logging each completed navigation, but only while this component exists.*

**`takeUntilDestroyed()`** ends the subscription when the component is destroyed. Like `toSignal()`, it must be called in an injection context.

**Try it:** open a course page, and the Console logs "CourseDetail saw a navigation to /courses/101". Click **Next course**, and it logs again. Click **Courses**, and then **Account**: no more lines, because the component was destroyed and its subscription ended with it.

**Experiment: remove the cleanup.** Change `.events.pipe(takeUntilDestroyed())` to just `.events`, and remove `takeUntilDestroyed` from the imports. Save, open a course page, then click **Courses** and **Account**. The destroyed component keeps logging "CourseDetail saw a navigation to /account" for every navigation, and each visit to a course page adds another subscription that never ends. Undo the change and save.

---

## The Account Page: the `async` Pipe

Click **Account**. It reads "Not signed in: the server responded 401." The Course API's `GET /api/me` endpoint stands in for one that requires a login, and it refuses any request without an `Authorization` header.

`Session`, in `src/app/features/session/session.ts`, holds the login state in a signal, and makes the request:

```typescript
@Service()
export class Session {
  private http = inject(HttpClient);
  private currentToken = signal<string | null>(null);

  readonly token = this.currentToken.asReadonly();

  logIn() {
    this.currentToken.set('demo-token');
  }

  logOut() {
    this.currentToken.set(null);
  }

  me() {
    return this.http.get<Me>('http://localhost:8080/api/me');
  }
}
```

*A token in a private signal, exposed read-only. "Logging in" just stores a made-up token.*

> **In older code:** a service like this often holds its state in a **`BehaviorSubject`**, an observable that stores a current value and emits it to every subscriber. A private signal exposed with `asReadonly()` does the same job.

`Account`, in `src/app/features/session/account/account.ts`, shapes the response into a message:

```typescript
protected status$ = this.session.me().pipe(
  map((me) => `Signed in as ${me.name}. The server received "${me.authorization}".`),
  catchError((error: HttpErrorResponse) =>
    of(
      error.status === 0
        ? 'The server is not responding.'
        : `Not signed in: the server responded ${error.status}.`,
    ),
  ),
);
```

*Turning a success or a failure into one line of text. The `$` suffix is a convention for a variable holding an observable.*

Its template consumes the observable with the **`async` pipe**, the third way to consume one:

```html
@if (status$ | async; as status) {
  <p>{{ status }}</p>
} @else {
  <p>Checking with the server…</p>
}
```

*The pipe subscribes when the template renders, and unsubscribes when the component is destroyed. Until a value arrives, it returns `null`.*

The `async` pipe does the same job as `toSignal()`, and is common in existing code. `as status` names the value once; writing `status$ | async` in several places would subscribe several times, and send several requests.

---

## Interceptors: a Token on Every Request

Click **Log in** in the nav. The Account page doesn't change, because its request already completed. Click **Courses**, then **Account** again: "Signed in as Course Catalog User. The server received "Bearer demo-token"."

Nothing in `Session.me()` or `Account` mentions a token. The header was added by an **interceptor**, a function `HttpClient` runs on every request. It's in `src/app/features/session/auth-interceptor.ts`:

```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();
  console.log(`${req.method} ${req.url} ${token ? '(with token)' : '(no token)'}`);

  if (!token) {
    return next(req);
  }
  const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authReq);
};
```

*Logging every request, and attaching the token when there is one.*

An interceptor is a function typed as **`HttpInterceptorFn`**. It receives the request and **`next`**, which passes a request on to the next interceptor or, after the last one, to the server. Like a route guard, it runs in an injection context, so `inject()` works.

Requests are **immutable**: an interceptor can't edit one, so it makes a changed copy with **`clone()`** and passes the copy on. `setHeaders` adds the header, or replaces it if the request already had one.

It runs because `app.config.ts` registers it with **`withInterceptors()`**, inside `provideHttpClient()`. Interceptors in that array run in order, on every request made through `HttpClient`, including those from `httpResource()`.

**Try it:**

1. With **Log in** clicked, go to **Courses**. The Console's interceptor line reads `GET http://localhost:8080/api/courses (with token)`: the list's `httpResource()` request goes through the interceptor too.
2. In the Network tab, click any request and open **Headers**. Under the request headers is `Authorization: Bearer demo-token`.
3. Click **Log out**, then go to **Account** again. The interceptor logs `(no token)`, and the server responds 401.

The Course API accepts any token, because it only stands in for a real login. Issuing and checking real tokens is the server's job. The interceptor only carries the credential; on its own, like a route guard, it isn't security.

---

## Key Takeaways

- An observable describes work and does nothing until something subscribes. An HTTP observable emits the response once and completes, or emits an `HttpErrorResponse`.
- Keep requests in a service that returns observables. `get<T>()` types the response for the compiler, but nothing checks it at runtime.
- Consume an observable with `subscribe()` for actions, or with `toSignal()` or the `async` pipe for data a component displays. `pipe()` with `map` shapes a response; `catchError` replaces a failure.
- An observable fed to `toSignal()` must handle its own errors, and it loads once. `httpResource()` fetches again when the signals in its URL function change or `reload()` is called.
- Show every state: check `error()` before reading `value()`, then loading, then the data, with `@empty` for an empty list.
- A long-lived stream like `Router.events` needs `takeUntilDestroyed()`; HTTP requests clean up after themselves.
- An interceptor registered with `withInterceptors()` sees every request, and changes one by passing `req.clone()` to `next()`.
