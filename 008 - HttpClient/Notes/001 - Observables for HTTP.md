# Observables for HTTP

Until now, every piece of data in our apps was already in memory when a component rendered. Data from a server isn't: a request takes time, and it might fail. Angular's `HttpClient` represents a request as an **observable**, from the **RxJS** library that Angular uses for asynchronous values. These notes cover only the part of RxJS that HTTP code needs.

---

## What an Observable Is

An **observable** is a stream of values delivered over time. Code that wants the values **subscribes**, and the observable calls it back: once for each value, then once more when the stream ends, or with an error if it fails.

Streams in general can emit many values: clicks, keystrokes, navigation events. An HTTP request is the simplest case. It **emits a single value**, the response body, and then **completes**:

```typescript
this.http.get<Course[]>('http://localhost:8080/api/courses').subscribe({
  next: (courses) => console.log('next:', courses.length),
  error: (error) => console.log('error:', error.status),
  complete: () => console.log('complete'),
});
```

*Subscribing with a handler for each kind of notification. A successful request logs `next: 5`, then `complete`.*

The object passed to `subscribe()` is an **observer**, with up to three handlers: `next` for each value, `error` if the request fails, and `complete` when the stream ends. A failed request calls `error` instead, and then nothing else.

---

## Observables Are Lazy

This is the part that surprises people: **calling `get()` sends nothing.** It returns an observable that *describes* a request. The request is sent only when something subscribes:

```typescript
this.http.get<Course[]>(url);              // no request
this.http.get<Course[]>(url).subscribe();  // the request is sent
```

*Creating an observable versus subscribing to it.*

With a `get()`, the mistake shows quickly: no data appears. With a `post()`, `put()` or `delete()`, it's sneakier. The code looks finished, no error appears, and the course is simply never created, because no request ever left the browser. The Network tab is the place to check: no subscription, no request.

---

## Three Ways to Consume an Observable

### `subscribe()`

`subscribe()` gives full control over the value, an error and completion. It's the right choice for requests that **change** data, where we react to the outcome:

```typescript
protected addCourse(course: NewCourse) {
  this.courseService.create(course).subscribe({
    next: (created) => this.courses.update((courses) => [...courses, created]),
    error: () => this.message.set('Could not add the course.'),
  });
}
```

*Creating a course, then adding the server's copy, with its new id, to a signal.*

### The `async` Pipe

The **`async` pipe** subscribes in the template and gives the template the latest value:

```typescript
protected titles$ = this.courseService.getAll().pipe(map((courses) => courses.map((c) => c.title)));
```

```html
@if (titles$ | async; as titles) {
  <p>{{ titles.join(', ') }}</p>
} @else {
  <p>Loading…</p>
}
```

*The pipe subscribes when the template renders, and unsubscribes when the component is destroyed. Until the response arrives, it returns `null`.*

The `$` suffix is a common convention for a variable holding an observable. `as titles` names the value once, so the template uses one subscription; writing `titles$ | async` in three places would create three subscriptions, and so three requests.

### `toSignal()`

**`toSignal()`** subscribes and turns the values into a signal, so server data works like everything else we've built since the Signals and Data Binding unit:

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

export class CourseList {
  private courseService = inject(CourseService);

  protected courses = toSignal(this.courseService.getAll(), { initialValue: [] });
  protected openCount = computed(() => this.courses().filter((c) => c.seatsLeft > 0).length);
}
```

*The response as a signal, with a `computed()` derived from it.*

Until the response arrives, the signal holds its **`initialValue`**. Without one, its type includes `undefined`, and every reader has to handle that.

`toSignal()` subscribes immediately and unsubscribes when the component is destroyed. To know which component that is, it must be called in an **injection context**, like `inject()`: a field initializer or the constructor. Called from a click handler, it fails with `NG0203: toSignal() can only be used within an injection context`.

**Which to use:** `toSignal()` for data a component displays, since it fits signals, `computed()` and the OnPush change detection from the Lifecycle and Change Detection unit; `subscribe()` for requests that change data or need custom handling. The `async` pipe does the same job as `toSignal()` and is common in existing code.

---

## Transforming Responses with `pipe()`

An observable's values can be transformed before they reach the subscriber. **`pipe()`** takes one or more **operators**, functions from RxJS that each produce a new observable from the one before.

**`map`** transforms each value, like an array's `map()` but applied to whatever the stream emits:

```typescript
import { map } from 'rxjs';

getOpenCourses() {
  return this.http
    .get<Course[]>(this.url)
    .pipe(map((courses) => courses.filter((course) => course.seatsLeft > 0)));
}
```

*The request emits the whole catalog; `map` turns it into only the courses with seats left.*

The HTTP response is one value, an array, so `map` receives the whole array once. Inside it, ordinary array methods do the work.

**`catchError`** handles a failure. It receives the error and returns a replacement observable:

```typescript
import { catchError, map, of } from 'rxjs';

getOpenCourses() {
  return this.http.get<Course[]>(this.url).pipe(
    map((courses) => courses.filter((course) => course.seatsLeft > 0)),
    catchError(() => of([])),
  );
}
```

*If the request fails, subscribers get an empty array instead of an error.*

**`of([])`** creates an observable that emits that one value and completes. The subscriber's `next` runs with `[]`, then `complete`, and `error` never runs. When to replace an error and when to show it is the subject of the Errors and Async State topic.

---

## Unsubscribing

A subscription keeps its handlers alive until the stream ends. HTTP observables end on their own: one value, then `complete`, and the subscription is finished. So a `subscribe()` on an HTTP request needs no cleanup.

**Long-lived** streams are different. `Router.events`, for example, emits on every navigation for as long as the app runs. A component that subscribes to it and is then destroyed leaves its handler running, the same leak as the uncleared timer in the Lifecycle and Change Detection unit. **`takeUntilDestroyed()`** ends a subscription when the component is destroyed:

```typescript
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class NavLog {
  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => console.log(event));
  }
}
```

*Listening to navigation events only while this component exists.*

It uses `DestroyRef` underneath, so like `toSignal()` it belongs in an injection context. The `async` pipe and `toSignal()` already unsubscribe on destroy; `takeUntilDestroyed()` is for a manual `subscribe()` to a stream that doesn't end.

> **In older code:** services hold shared state in a **`BehaviorSubject`**, an observable that stores a current value and emits it to every subscriber, such as `private courses$ = new BehaviorSubject<Course[]>([])`, updated with `this.courses$.next(newList)` and read with `.asObservable()`. A private writable signal exposed with `asReadonly()`, as in the Component Communication and Services unit, does the same job.

---

## Key Takeaways

- An observable is a stream of values. An HTTP request's observable emits the response once and completes, or emits an error.
- Observables are lazy: nothing is sent until something subscribes. A `post()` without a subscription silently never happens.
- Consume an observable with `subscribe()` (for requests that change data), the `async` pipe, or `toSignal()` (for data a component displays). `toSignal()` needs an injection context and usually an `initialValue`.
- `pipe()` chains operators: `map` transforms the value, and `catchError` replaces a failure with another observable, such as `of([])`.
- HTTP subscriptions end on their own. A manual subscription to a long-lived stream needs `takeUntilDestroyed()`.
