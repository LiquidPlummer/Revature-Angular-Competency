# Reading Questions: HttpClient

## 001 - Observables for HTTP

1. Why is a `post()` call that nobody subscribes to never sent, and why is that mistake easy to miss?
2. Each subscription to an HTTP observable sends its own request. How should that shape the way we use the `async` pipe in a template?
3. When is `toSignal()` the better way to consume an HTTP observable, and when is `subscribe()`?
4. Why does a `subscribe()` to an HTTP request need no cleanup, while a `subscribe()` to `Router.events` does?

## 002 - Making Requests

1. Why should a service return observables from its HTTP methods rather than subscribing to them itself?
2. If `HttpClient` can be injected without any setup in Angular 22, why register it with `provideHttpClient()` at all?
3. An app compiles cleanly, but a field that `get<Course[]>()` says every course has is `undefined` at runtime. Why didn't TypeScript catch it?

## 003 - Errors and Async State

1. Why is `catchError(() => of([]))` often the wrong way to handle a failed request for a list?
2. What does an `HttpErrorResponse` with a `status` of `0` tell us that a `404` doesn't?
3. Why must an observable passed to `toSignal()` handle its own errors?
4. What does `httpResource()` give a component that `toSignal()` doesn't?
5. Why must a template check a resource's `error()` before it reads `value()`?
6. Why do requests that change data still go through `HttpClient` methods with `subscribe()`, even in an app that reads its data with `httpResource()`?

## 004 - Interceptors

1. What does an interceptor give us that adding a header in each service method wouldn't?
2. Why does an interceptor pass `req.clone()` to `next()` instead of changing `req` itself?
