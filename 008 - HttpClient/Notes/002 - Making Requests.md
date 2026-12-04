# Making Requests

**`HttpClient`** is Angular's service for talking to a server over HTTP. Each of its methods builds a request and returns an observable of the response, so everything from the Observables for HTTP topic applies: nothing is sent until something subscribes.

---

## Making `HttpClient` Available

`HttpClient` is a service like any other, so a component or service gets it with `inject()`:

```typescript
import { HttpClient } from '@angular/common/http';

private http = inject(HttpClient);
```

*Injecting `HttpClient`.*

As of Angular 22, `HttpClient` is provided in the root injector, so this works with no setup at all. To **configure** it, we register it ourselves with **`provideHttpClient()`** in `app.config.ts`:

```typescript
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes), provideHttpClient()],
};
```

*Registering `HttpClient` at the application level, where its configuration goes.*

`provideHttpClient()` takes optional **features** as arguments, the way `provideRouter()` takes `withComponentInputBinding()`. The one we'll use is `withInterceptors()`, in the Interceptors topic. Adding `provideHttpClient()` from the start makes it obvious where that configuration belongs, and before Angular 22 it was required, so nearly every existing app has it.

---

## The Course API

From this unit on, our apps talk to the **Course API**, a small Spring Boot server in the `Course API` folder at the root of the course materials. It serves the same course catalog our earlier services hardcoded, and keeps it in memory, so **restarting the server resets the data**.

It needs JDK 21 or later. From the `Course API` folder:

```bash
./mvnw spring-boot:run
```

*Starting the API. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

It's ready when the log shows `Tomcat started on port 8080`, and <http://localhost:8080/api/courses> shows the catalog as JSON. Leave it running in its own terminal next to `ng serve`.

| Method and path | What it does | Responses |
|---|---|---|
| `GET /api/courses` | Lists every course. Add `?delay=2000` to wait 2 seconds first. | `200` |
| `GET /api/courses/{id}` | Gets one course. | `200`, or `404` |
| `POST /api/courses` | Creates a course; the server assigns the `id`. | `201`, or `400` |
| `PUT /api/courses/{id}` | Replaces a course. | `200`, `400` or `404` |
| `DELETE /api/courses/{id}` | Removes a course. | `204` with no body, or `404` |
| `GET /api/me` | Needs an `Authorization` header. | `200`, or `401` |

*The Course API's endpoints. The `README.md` in its folder has the details.*

The API accepts requests only from `http://localhost:4200`, the address `ng serve` uses by default. The browser enforces that rule, called **CORS** (cross-origin resource sharing): a page may call a server on a different origin, here a different port, only if that server says it allows the page's origin.

---

## The Four Request Methods

HTTP calls belong in a service, not in components. Components ask the service for data and stay unaware of URLs and request details, the same split as in the Component Communication and Services unit:

```typescript
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Course, NewCourse } from './course';

@Service()
export class CourseService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/courses';

  getAll() {
    return this.http.get<Course[]>(this.url);
  }

  getById(id: number) {
    return this.http.get<Course>(`${this.url}/${id}`);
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

*A service wrapping each Course API endpoint. Each method returns an observable; the caller subscribes.*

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

*The course model in `course.ts`. A new course has every field except `id`, which the server assigns.*

The methods map one-to-one onto HTTP:

- **`get(url)`** reads data.
- **`post(url, body)`** creates something. `HttpClient` serializes the body to JSON and sets the `Content-Type: application/json` header. The Course API responds with the created course, including its new `id`.
- **`put(url, body)`** replaces the resource at that URL with the body, and responds with the updated course.
- **`delete(url)`** removes it. The Course API responds with `204 No Content`, so the observable emits `null` and completes.

The service returns the observables without subscribing, leaving the caller to decide how to consume them: `toSignal()` for a list a component displays, or `subscribe()` for a button that deletes a course.

---

## Typing Responses with `get<T>()`

The type parameter in `get<Course[]>()` tells TypeScript what the response body is, so `courses[0].title` type-checks and the editor can autocomplete it. Without one, the body is typed `Object`, and nothing useful can be done with it.

The type parameter is **only a promise to the compiler.** TypeScript types don't exist when the app runs, so nothing checks that the server's JSON matches `Course`. If the server renames `seatsLeft` to `seats_left`, the app still compiles, the response is accepted, and `course.seatsLeft` is quietly `undefined` everywhere. The same applies to values: `startDate` arrives as a `"2027-01-11"` string, because JSON has no date type, so the model declares it as `string` rather than `Date`.

The interface describes what we expect the server to send, and is kept in step with the server by hand. When data looks wrong, the **Network** tab in the dev tools shows the response exactly as it arrived.

---

## Key Takeaways

- In Angular 22, `HttpClient` can be injected without setup. `provideHttpClient()` in `app.config.ts` is where it's configured.
- The Course API runs on port 8080, accepts requests from `localhost:4200`, and resets its data on restart.
- Keep requests in a service that returns observables. `get()`, `post()`, `put()` and `delete()` map onto the HTTP methods, and `HttpClient` sends and parses JSON.
- `get<T>()` types the response for the compiler only. Nothing checks it at runtime, so keep the model in step with the server, and check the Network tab when data looks wrong.
