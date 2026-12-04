# Errors and Async State

Data from a server goes through stages: it's **loading**, then it has **arrived**, or the request **failed**, and an arrived list can still be **empty**. A component that only handles "arrived" shows a blank page while loading and a broken one on failure.

---

## When a Request Fails

A failed request doesn't emit a value. Its observable emits an **error** instead, an **`HttpErrorResponse`**, and then stops. Two kinds of failure produce one:

- **The server responded with an error status**, such as `404 Not Found` or `400 Bad Request`. The response arrived; it just isn't the data we asked for.
- **No response arrived at all.** The server is down, the network is unavailable, or the browser blocked the request (for example, because of CORS). There's no status code, so `status` is `0`.

The useful parts of an `HttpErrorResponse`:

| Property | Holds |
|---|---|
| `status` | The HTTP status code, such as `404`, or `0` if no response arrived. |
| `message` | A description Angular builds, such as `Http failure response for http://localhost:8080/api/courses/999: 404`. |
| `error` | The **body** the server sent with the error, if any. |

*What an `HttpErrorResponse` carries.*

The `error` property is the server's own explanation. For a missing course, the Course API's body includes `"message": "No course with id 999"`. For a `POST` that fails validation, it lists each invalid field:

```json
{
  "message": "Validation failed",
  "errors": { "title": "must not be blank" }
}
```

*The Course API's `400` body, available as `error.error` in the app.*

`message` is written for developers. What the user sees should come from `status` and, when there is one, the body.

---

## Handling Errors with `catchError`

With `subscribe()`, the observer's `error` handler deals with the failure, as in the Observables for HTTP topic. When the observable feeds a signal or a template instead, **`catchError`** handles it inside the pipe. It receives the error and returns a replacement observable, so the stream ends normally instead of failing.

What the replacement should be depends on what the user ought to see. Replacing a failure with `of([])` turns "the server is down" into "there are no courses", which is wrong in a way the user can't detect. The failure should be recorded somewhere the template can show it:

```typescript
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, of } from 'rxjs';

export class CourseList {
  private courseService = inject(CourseService);

  protected errorMessage = signal('');
  protected courses = toSignal(
    this.courseService.getAll().pipe(
      catchError((error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.status === 0 ? 'The course server is not responding.' : 'Could not load courses.',
        );
        return of([]);
      }),
    ),
    { initialValue: [] },
  );
}
```

*Recording a readable message in a signal, then substituting an empty list so the stream completes.*

The empty list still arrives, but the template now has a separate signal saying why it's empty.

The `catchError` here is needed, not just polite. If an observable given to `toSignal()` fails, the signal **throws the error** whenever it's read, and a template reading it breaks. Every observable that feeds `toSignal()` should handle its own errors first.

---

## Showing Every State with `toSignal()`

`toSignal()` gives us a value and, with `catchError`, an error. It doesn't tell us whether the request is still running. With `initialValue: []`, "still loading" and "loaded, but empty" look identical.

Leaving out `initialValue` fills the gap. The signal is then `undefined` until the response arrives, so `undefined` means "loading":

```html
@if (errorMessage()) {
  <p>{{ errorMessage() }}</p>
} @else if (courses(); as courses) {
  <p>{{ courses.length }} courses</p>
} @else {
  <p>Loading courses…</p>
}
```

*Telling the states apart: an error message, a value, or no value yet. An empty array is truthy, so a loaded but empty list still reaches the middle branch.*

That works, but the states are spread across two signals and a convention about `undefined`, rebuilt by hand for every request, and there's no way to send the request again. Keeping value, loading and error together is exactly what `httpResource()` does.

---

## `httpResource()`

**`httpResource()`** makes a GET request and exposes the result as a set of signals. It's built on `HttpClient`, so it uses the same configuration, but it hands back state rather than an observable:

```typescript
import { httpResource } from '@angular/common/http';

export class CourseList {
  protected courses = httpResource<Course[]>(() => 'http://localhost:8080/api/courses', {
    defaultValue: [],
  });
}
```

*A resource holding the course list, the request's progress, and any error.*

The resource has:

- **`value()`**: the response body, or `defaultValue` until it arrives.
- **`isLoading()`**: `true` while a request is running.
- **`error()`**: the error if the request failed, otherwise `undefined`.
- **`hasValue()`**: `true` once there's a value to show.
- **`status()`**: one word for the current state: `'loading'`, `'resolved'`, `'error'`, and a few others.
- **`reload()`**: sends the request again, for a Retry button.

The first argument is a **function** returning the URL, not the URL itself. `httpResource()` tracks the signals that function reads, like `computed()`, and sends a new request whenever one changes:

```typescript
id = input.required<string>();
protected course = httpResource<Course>(() => `http://localhost:8080/api/courses/${this.id()}`);
```

*Fetching a course by a route parameter, and fetching again when the parameter changes.*

This pairs naturally with route parameters bound as inputs, from the Routing unit: when the router reuses the component for a different id, the input changes and the resource follows. If the function returns `undefined`, the resource stays `'idle'` and sends nothing, which suits a value that isn't known yet.

Unlike an observable from `HttpClient`, the request is sent as soon as the resource is created; there's nothing to subscribe to. `httpResource()` is for **reading** data. Requests that change data, such as `POST`, `PUT` and `DELETE`, are actions that happen at a specific moment, like a button click, and still go through the service's `HttpClient` methods with `subscribe()`.

There's one trap. In the error state, **reading `value()` throws** ("Resource is currently in an error state"), even when there's a `defaultValue`. Templates must check `error()` before touching `value()`.

---

## Rendering Async State in a Template

With the state in signals, the template handles each case in turn:

```html
@if (courses.error()) {
  <p>Could not load courses.</p>
  <button (click)="courses.reload()">Try again</button>
} @else if (courses.isLoading()) {
  <p>Loading courses…</p>
} @else {
  <ul>
    @for (course of courses.value(); track course.id) {
      <li>{{ course.title }}</li>
    } @empty {
      <li>No courses yet.</li>
    }
  </ul>
}
```

*Error first, so `value()` is never read in the error state; then loading; then the list, with `@empty`, from the Control Flow unit, for a successful but empty response.*

The Course API's `?delay=2000` parameter makes the loading state visible long enough to see. Stopping the API with **Ctrl+C** and reloading the page shows the error state; starting the API again and clicking **Try again** brings the list back.

---

## Key Takeaways

- A failed request emits an `HttpErrorResponse`: `status` is the HTTP code, or `0` when no response arrived, and `error` is the server's body.
- `catchError` ends a failing stream with a replacement value. Record the failure where the template can show it, rather than disguising it as empty data.
- An observable passed to `toSignal()` must handle its own errors, or reading the signal throws.
- `httpResource()` exposes `value()`, `isLoading()` and `error()` as signals, and re-fetches when a signal in its URL function changes. Use it for reads; use `HttpClient` methods for writes.
- In a template, check `error()` before reading `value()`, then loading, then the data, with `@empty` for an empty result.
