# Interceptors

Some things should happen to every request an app sends, such as attaching a login token. Writing that into every service method repeats it everywhere and makes it easy to miss one. An **interceptor** is a function that `HttpClient` runs on every request, in one place.

---

## Writing an Interceptor

An interceptor is a function typed as **`HttpInterceptorFn`**. It receives the outgoing request and a function called **`next`**, which passes the request on:

```typescript
import { HttpInterceptorFn } from '@angular/common/http';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  console.log(`${req.method} ${req.url}`);
  return next(req);
};
```

*An interceptor that logs every request, then sends it on unchanged.*

`next(req)` hands the request to the next interceptor, or, after the last one, sends it to the server. It returns the observable of the response, and the interceptor returns that in turn. An interceptor that never calls `next()` stops the request: nothing is sent.

Like a route guard, an interceptor is a plain exported function, not a class, and Angular calls it in an injection context, so **`inject()`** works inside it.

The CLI can generate one:

```bash
ng generate interceptor auth
```

*Creating `src/app/auth-interceptor.ts` with an `HttpInterceptorFn` that passes every request through.*

---

## Registering Interceptors with `withInterceptors()`

An interceptor runs only once it's registered. Registration is part of configuring `HttpClient`, so it goes in `provideHttpClient()` in `app.config.ts`, using the **`withInterceptors()`** feature:

```typescript
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth-interceptor';
import { loggingInterceptor } from './logging-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, loggingInterceptor])),
  ],
};
```

*Registering two interceptors. Every request made through `HttpClient`, including those from `httpResource()`, passes through both.*

Interceptors run **in array order**. Here `authInterceptor` sees each request first, and whatever it passes to `next()` is what `loggingInterceptor` receives. Order matters whenever one interceptor depends on another's work, such as a logger that should record the final headers.

---

## Adding an Auth Header

The most common interceptor attaches a credential to every request. Servers that require a login usually expect an `Authorization` header carrying a **token**, a string the server issued when the user logged in:

```http
Authorization: Bearer eyJhbGciOi...
```

*The usual form of the header. `Bearer` means "whoever holds this token".*

A request can't be edited in place. **`HttpRequest`** objects are **immutable**, so the interceptor makes a modified copy with **`clone()`** and passes the copy on:

```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Session } from './session';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();

  if (!token) {
    return next(req);
  }
  const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authReq);
};
```

*Reading the token from a service and attaching it to every request, when there is one.*

`setHeaders` adds the header, or replaces it if the request already has one. The original `req` is untouched: an interceptor that runs earlier, or a retry, still sees the request as it was.

The Course API's `GET /api/me` endpoint shows the effect. Called without the header, it responds `401 Unauthorized`. With `authInterceptor` registered and a token in `Session`, the same `http.get('http://localhost:8080/api/me')` call, with no change to the calling code, responds `200` and echoes the header it received. The **Network** tab shows the header on the request, and on every other request the app sends.

The Course API accepts any value, because it only stands in for a real login. Issuing and checking real tokens is the server's job, and like route guards, nothing the browser does here is security on its own: it only carries the credential.

---

## Key Takeaways

- An interceptor is an `HttpInterceptorFn`, a function receiving the request and `next`. It returns `next(req)` to send the request on.
- Register interceptors with `provideHttpClient(withInterceptors([...]))`. They run on every `HttpClient` request, in array order.
- Requests are immutable: change one with `req.clone()`, for example `clone({ setHeaders: { Authorization: ... } })`, and pass the copy to `next()`.
- `inject()` works in an interceptor, so it can read a token from a service.
