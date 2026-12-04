# Answer Key: HttpClient

## 001 - Observables for HTTP

**Q1:** Why is a `post()` call that nobody subscribes to never sent, and why is that mistake easy to miss?

**A:** **Observables are lazy.** `post()` returns an observable that *describes* a request; the request is sent only when something **subscribes**. A call whose return value is thrown away creates the description and nothing else. It's easy to miss because nothing fails: there's no compile error (TypeScript doesn't require using a return value), no runtime error, and no failed request, because there's no request at all. With a `get()`, missing data gives it away; with a `post()`, `put()` or `delete()`, the code looks finished and the change simply never reaches the server.

```typescript
this.courseService.create(course);                              // nothing sent
this.courseService.create(course).subscribe(() => this.load()); // sent
```

Discussion point: the Network tab is the definitive check. No subscription, no request.

---

**Q2:** Each subscription to an HTTP observable sends its own request. How should that shape the way we use the `async` pipe in a template?

**A:** Every `| async` in a template is a separate **subscription**, so writing `courses$ | async` in three places sends three identical requests. The fix is to unwrap the observable **once** and name the value with `as`, then use the name everywhere inside the block:

```html
@if (titles$ | async; as titles) {
  <p>{{ titles.join(', ') }}</p>
}
```

Discussion point: the same rule applies to `toSignal()` and `subscribe()`: two subscriptions to the same HTTP observable mean two requests. Laziness is per subscriber.

---

**Q3:** When is `toSignal()` the better way to consume an HTTP observable, and when is `subscribe()`?

**A:** **`toSignal()`** suits data a component **displays**: it subscribes, holds the latest value in a signal, and unsubscribes on destroy, so the data works with `computed()`, templates and OnPush change detection like any other signal. **`subscribe()`** suits requests that **change data** or need custom handling of the outcome, such as reloading a list after a `POST` succeeds or showing a message when it fails, typically triggered by a click.

Discussion point: `toSignal()` subscribes once, when it's created, and must be called in an **injection context** (`NG0203` otherwise). It can't be called from a click handler, and it won't fetch again on its own. The `async` pipe does the same job as `toSignal()` and is common in existing code.

---

**Q4:** Why does a `subscribe()` to an HTTP request need no cleanup, while a `subscribe()` to `Router.events` does?

**A:** An HTTP observable **completes** after emitting its one response (or errors), which ends the subscription on its own. `Router.events` is **long-lived**: it emits on every navigation for as long as the app runs and never completes. A component that subscribes to it and is destroyed leaves its handler running, a leak that also keeps acting on a component that no longer exists. **`takeUntilDestroyed()`** ends the subscription when the component is destroyed:

```typescript
inject(Router)
  .events.pipe(takeUntilDestroyed())
  .subscribe((event) => console.log(event));
```

Discussion point: this is the same leak as an uncleared `setInterval` from the Lifecycle unit, and `takeUntilDestroyed()` uses `DestroyRef` underneath, so it needs an injection context. The `async` pipe and `toSignal()` unsubscribe automatically.

---

## 002 - Making Requests

**Q1:** Why should a service return observables from its HTTP methods rather than subscribing to them itself?

**A:** Returning the observable leaves the **caller** to decide how to consume it: `toSignal()` for a list the component displays, `subscribe()` with handlers for a button that deletes a course, or `pipe()` to shape the result further. The service stays a thin description of the API (URLs, methods, response types) and knows nothing about what the UI does with the result. A service that subscribed internally would have to pick one strategy for every caller, and callers couldn't react to success or failure.

```typescript
remove(id: number) {
  return this.http.delete<void>(`${this.url}/${id}`);
}
```

Discussion point: because the observable is lazy, returning it costs nothing; the request happens only when the caller subscribes.

---

**Q2:** If `HttpClient` can be injected without any setup in Angular 22, why register it with `provideHttpClient()` at all?

**A:** `provideHttpClient()` is where `HttpClient` is **configured**. It accepts **features**, such as `withInterceptors()`, the same way `provideRouter()` accepts `withComponentInputBinding()`. Registering it in `app.config.ts` from the start makes the app's HTTP setup visible in one place, and gives interceptors somewhere to go.

Discussion point: before Angular 22, `provideHttpClient()` was required, and leaving it out failed with `NullInjectorError: No provider for HttpClient`. Nearly every existing app has it, and tutorials still describe it as mandatory.

---

**Q3:** An app compiles cleanly, but a field that `get<Course[]>()` says every course has is `undefined` at runtime. Why didn't TypeScript catch it?

**A:** The type parameter is **only a promise to the compiler**. TypeScript types are erased when the app is built, so nothing at runtime compares the server's JSON with `Course`. If the server renames `seatsLeft` to `seats_left`, the response is accepted as typed, the app compiles, and `course.seatsLeft` is quietly `undefined` everywhere. The interface has to be kept in step with the API by hand.

Discussion point: the same applies to value types. `startDate` arrives as a string because JSON has no date type, which is why the model declares it as `string`. The Network tab's **Response** view shows exactly what arrived, which settles whether a problem is in the data or in the app.

---

## 003 - Errors and Async State

**Q1:** Why is `catchError(() => of([]))` often the wrong way to handle a failed request for a list?

**A:** It turns "the request failed" into "there are no courses", which is **wrong in a way the user can't detect**. The template shows an empty list, or "No courses yet", and nothing suggests the server is down. A failure should be recorded somewhere the template can show it, such as an error signal, even if an empty list is also substituted so the stream completes:

```typescript
catchError((error: HttpErrorResponse) => {
  this.errorMessage.set(
    error.status === 0 ? 'The course server is not responding.' : 'Could not load courses.',
  );
  return of([]);
}),
```

Discussion point: `of([])` is reasonable where an empty result is genuinely harmless, such as an optional sidebar. The question to ask is whether the user should know something went wrong.

---

**Q2:** What does an `HttpErrorResponse` with a `status` of `0` tell us that a `404` doesn't?

**A:** A **`404`** means the server **responded**: the request arrived, and the server said the resource doesn't exist. Its body (`error.error`) usually explains why. A status of **`0`** means **no response arrived at all**: the server is down, the network is unavailable, or the browser blocked the request, for example because of CORS. There's no status code and no server body. The two call for different messages: "that course doesn't exist" versus "the server isn't responding, try again later".

Discussion point: `HttpErrorResponse.message` (such as "Http failure response for …: 404") is written for developers. User-facing text should come from `status` and the server's body.

---

**Q3:** Why must an observable passed to `toSignal()` handle its own errors?

**A:** If the observable fails, the signal **throws the error every time it's read**. A template that reads it fails on every render, and because rendering stops at the error, parts of the page that have nothing to do with that signal can stop updating too. Putting `catchError` in the pipe before `toSignal()` turns the failure into an ordinary value:

```typescript
protected openCount = toSignal(
  this.courseService.getOpenCount().pipe(catchError(() => of(null))),
  { initialValue: null },
);
```

Discussion point: in the HttpClient lab, removing this `catchError` and stopping the API fills the Console with `ERROR` lines, and the course list's own error message never appears.

---

**Q4:** What does `httpResource()` give a component that `toSignal()` doesn't?

**A:** `toSignal()` gives a value and, with `catchError`, a way to record an error, but no way to tell "loading" from "loaded but empty", and no way to fetch again. **`httpResource()`** keeps the whole request state together as signals: `value()`, `isLoading()`, `error()`, `hasValue()` and `status()`, plus **`reload()`**. Its URL is a **function**, and it tracks the signals that function reads, sending a new request whenever one changes:

```typescript
id = input.required<string>();
protected course = httpResource<Course>(() => `${this.url}/${this.id()}`);
```

Discussion point: that reactivity pairs with route parameters bound as inputs, since the router reuses the component when only the parameter changes. A URL function returning `undefined` leaves the resource `'idle'` with no request sent.

---

**Q5:** Why must a template check a resource's `error()` before it reads `value()`?

**A:** In the error state, **reading `value()` throws** ("Resource is currently in an error state"), even when the resource has a `defaultValue`. A template that reads `value()` first breaks exactly when it most needs to show something useful. Checking `error()` first guarantees `value()` is only read when it's safe:

```html
@if (courses.error()) {
  <p>Could not load courses.</p>
  <button (click)="courses.reload()">Try again</button>
} @else if (courses.isLoading()) {
  <p>Loading courses…</p>
} @else {
  @for (course of courses.value(); track course.id) { … } @empty { … }
}
```

Discussion point: this order covers all four states: error, loading, populated, and empty through `@empty`.

---

**Q6:** Why do requests that change data still go through `HttpClient` methods with `subscribe()`, even in an app that reads its data with `httpResource()`?

**A:** A `POST`, `PUT` or `DELETE` is an **action that happens at a specific moment**, usually a click, and the app needs to react to its outcome: reload a list on success, show the server's validation errors on failure. `httpResource()` models **state**: it fetches when it's created and again whenever its URL's signals change, which fits reading data but not "send this once, now". `subscribe()` with `next` and `error` handlers matches an action exactly.

Discussion point: the two combine naturally. After a successful write, calling the list resource's `reload()` brings the displayed data up to date.

---

## 004 - Interceptors

**Q1:** What does an interceptor give us that adding a header in each service method wouldn't?

**A:** An interceptor runs on **every request** made through `HttpClient`, including those from `httpResource()`, from one place. Adding the header in each service method repeats the same code everywhere, and every new method is another chance to forget it. With an interceptor, services and components don't know the header exists; the Account page in the guided example started getting `200` instead of `401` with no change to its calling code.

```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();
  if (!token) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

Discussion point: interceptors are registered with `provideHttpClient(withInterceptors([...]))` and run in array order. Like route guards, they run in an injection context, so `inject()` works. Attaching a token isn't security on its own; the server still has to check it.

---

**Q2:** Why does an interceptor pass `req.clone()` to `next()` instead of changing `req` itself?

**A:** **`HttpRequest` objects are immutable**: there's no way to change one in place. `clone()` makes a copy with the requested changes, such as `setHeaders`, and that copy is what continues down the chain. Immutability is what makes chaining safe: each interceptor receives a request and decides what to pass on, with no risk of altering a request that an earlier interceptor, or a retry, still holds.

Discussion point: `setHeaders` adds a header, or replaces one the request already had. Every option of `clone()` produces a new request and leaves the original untouched.
