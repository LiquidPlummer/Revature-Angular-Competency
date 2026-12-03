# HTTP & Async Data

Most applications get their data from a server. That introduces a problem components haven't had to deal with yet: **the data isn't there when the component renders.** A request takes time, it might fail, and the template has to render something in the meantime.

---

## `provideHttpClient()`

Angular's HTTP support is opt-in:

```typescript
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]
};
```

*Registering `HttpClient` for the whole application — without this, injecting it fails.*

Omit it and injecting `HttpClient` produces:

```
NullInjectorError: No provider for HttpClient!
```

*The error when HTTP support hasn't been registered — the import statement isn't enough on its own.*

The opt-in design keeps unused framework code out of the bundle. An app that never makes an HTTP request doesn't ship the HTTP layer.

`provideHttpClient()` accepts features as arguments — `withInterceptors()` for auth headers and centralized error handling, `withFetch()` to use the browser's `fetch` instead of `XMLHttpRequest`. Interceptors are an Advanced topic.

---

## Observables vs. Promises

`HttpClient` returns **Observables**, not Promises. The difference matters enough to be worth a moment.

A **Promise** represents one future value. It's created already running, resolves or rejects exactly once, and can't be cancelled.

An **Observable** represents a **stream** of values over time. It emits any number of values — zero, one, or thousands — and importantly, it's **lazy**: nothing happens until something subscribes. It can also be cancelled.

| | Promise | Observable |
|---|---|---|
| Values | Exactly one | Any number over time |
| Starts | Immediately on creation | Only when subscribed |
| Cancellable | No | Yes, by unsubscribing |
| Operators | `.then()` chaining | A large library of operators |

For a single HTTP request, a Promise would honestly be sufficient — the request produces one response and ends. Angular uses Observables anyway, for two practical reasons.

**Cancellation.** A search-as-you-type box fires a request per keystroke. With Observables, each new keystroke can cancel the in-flight request, so a slow early response can't overwrite a fast later one. Promises can't do this.

**Consistency and composition.** Router events, form value changes, and HTTP responses are all Observables, so the same operators work across all of them. Debouncing a search box, retrying a failed request, and combining two sources are all standard, composable operations.

### Lazy Is the Part That Surprises People

This deserves emphasis, because it produces a specific confusing bug:

```typescript
this.http.get<Product[]>('/api/products');    // no request is sent
```

*Creating an Observable without subscribing — this line does nothing at all.*

The Observable is a *description* of a request, not the request itself. Nothing is sent until something subscribes. The symptom is a network tab with no request in it and a developer certain the code ran — and it did, it just didn't do anything.

**No subscription, no request.**

---

## `get<T>()` — Typing a Response

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = '/api/products';

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  search(term: string): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl, {
      params: { q: term, limit: 20 }
    });
  }
}
```

*A service wrapping the API — the type parameter on `get<T>()` describes what the endpoint returns.*

The `params` option builds the query string and handles URL encoding, which is safer than assembling the URL by hand.

### What the Type Parameter Does — and Doesn't

`get<Product[]>()` tells TypeScript to treat the response as `Product[]`. Downstream code is fully typed, autocomplete works, and misspelled properties are compile errors.

What it does **not** do is verify anything. There's no runtime check. If the API returns something different, TypeScript never notices, and we get a runtime error somewhere further along with a confusing message.

The type parameter is a **promise we make to the compiler**, not a proof. Validating untrusted responses at runtime — with a library like Zod, or hand-written guards — is a separate concern worth knowing about for APIs we don't control.

### The Other Verbs

```typescript
this.http.post<Product>(this.baseUrl, newProduct);
this.http.put<Product>(`${this.baseUrl}/${id}`, updated);
this.http.patch<Product>(`${this.baseUrl}/${id}`, { price: 19.99 });
this.http.delete<void>(`${this.baseUrl}/${id}`);
```

*The standard HTTP verbs — `post`, `put`, and `patch` take a request body as their second argument.*

`HttpClient` serializes the body to JSON and sets the `Content-Type` header automatically.

### `post()` Is Lazy Too

This is where laziness causes a genuine bug rather than a puzzle:

```typescript
// Nothing is sent. The record is not created.
this.productService.create(newProduct);

// Correct
this.productService.create(newProduct).subscribe({
  next: created => this.onCreated(created),
  error: err => this.showError(err)
});
```

*A `post()` without a subscription sends no request — the code looks complete, and nothing happens.*

With a `get()`, the missing data is obvious immediately. With a `post()`, the form appears to submit, no error appears, and the record simply never exists. Anything that changes server state must be subscribed to.

---

## `subscribe()` vs. the `async` Pipe

Two ways to consume an Observable, with different tradeoffs.

### Manual Subscription

```typescript
export class ProductList implements OnInit {
  private productService = inject(ProductService);

  products = signal<Product[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  ngOnInit() {
    this.productService.getAll().subscribe({
      next: data => {
        this.products.set(data);
        this.isLoading.set(false);
      },
      error: err => {
        this.error.set('Could not load products.');
        this.isLoading.set(false);
      }
    });
  }
}
```

*Subscribing manually and storing the result in signals — explicit about loading and error state.*

`subscribe()` takes an observer with up to three handlers: `next` for each emitted value, `error` if it fails, and `complete` when the stream ends. An HTTP Observable emits once and completes.

This gives full control, and it's more code. It also creates a subscription — though for `HttpClient` specifically, the Observable completes after one emission, so it cleans itself up. Long-lived Observables are the ones that need `takeUntilDestroyed()`.

### The `async` Pipe

```typescript
export class ProductList {
  private productService = inject(ProductService);
  products$ = this.productService.getAll();
}
```

*Exposing the Observable itself — no subscription in the class at all.*

```html
@if (products$ | async; as products) {
  @for (product of products; track product.id) {
    <app-product-card [product]="product"></app-product-card>
  } @empty {
    <p>No products found.</p>
  }
} @else {
  <app-spinner></app-spinner>
}
```

*The `async` pipe subscribing in the template, unwrapping the value, and unsubscribing automatically on destroy.*

The `$` suffix on `products$` is a convention marking a variable as an Observable. It's widespread and worth adopting.

Notice that the subscription happens because the template used the pipe. Before it emits, `products$ | async` is `null`, so the `@else` renders the spinner — the loading state comes for free.

**The `async` pipe unsubscribes automatically**, which removes a whole category of memory leak.

One thing to watch: each `| async` on the same Observable creates a **separate subscription**, which for HTTP means a separate request. This is why `; as products` matters — it subscribes once and reuses the value.

### Choosing

**Use the `async` pipe** when data flows straight from a source to the template. Less code, automatic cleanup, and a free loading state.

**Use `subscribe()`** when the response needs work beyond display — updating other state, navigating, showing a toast — or when explicit loading and error signals are wanted.

---

## `toSignal()` — Bringing Observables Into Signals

`toSignal()` converts an Observable into a signal, which lets async data participate in the reactive system alongside everything else:

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

export class ProductList {
  private productService = inject(ProductService);

  products = toSignal(this.productService.getAll(), { initialValue: [] });

  productCount = computed(() => this.products().length);
  hasProducts = computed(() => this.products().length > 0);
}
```

*Converting an HTTP Observable to a signal — the result composes with `computed()` like any other signal.*

```html
@for (product of products(); track product.id) { … }
```

*Reading the signal in the template — no `async` pipe, and no `null` to handle if an initial value was given.*

`toSignal()` subscribes immediately and unsubscribes when the injection context is destroyed, so cleanup is handled.

The `initialValue` option matters. Without it, the signal's type includes `undefined` — correct, since there's no value until the response arrives, and it means handling `undefined` everywhere. Supplying `[]` gives a sensible empty state and a cleaner type.

The real benefit is uniformity. Async data becomes a signal, so `computed()`, `effect()`, and template bindings all work on it exactly as they do on local state. There's no separate mental model for "data from the server."

There's also `toObservable()` for the other direction, converting a signal into an Observable — useful for feeding signal state into RxJS operators.

### `resource()`

Newer Angular includes `resource()` and `httpResource()`, purpose-built for async data that depends on signals. They handle loading and error state and re-fetch automatically when a dependency changes:

```typescript
export class ProductDetail {
  productId = input.required<number>();

  productResource = resource({
    params: () => ({ id: this.productId() }),
    loader: ({ params }) => fetch(`/api/products/${params.id}`).then(r => r.json())
  });
}
```

*A resource that re-fetches whenever `productId` changes, exposing loading and error state as signals.*

```html
@if (productResource.isLoading()) {
  <app-spinner></app-spinner>
} @else if (productResource.error()) {
  <p class="error">Could not load this product.</p>
} @else {
  <h1>{{ productResource.value()?.name }}</h1>
}
```

*Reading a resource's state — loading, error, and value are all signals.*

This API is newer and still evolving, so check the docs for the version in use. It's the direction Angular is heading for data fetching, and it's worth watching.

---

## Basic Error Handling

Network requests fail. A template with no error path shows a blank screen when they do.

The simplest approach is the `error` handler on `subscribe()`:

```typescript
this.productService.getAll().subscribe({
  next: data => this.products.set(data),
  error: err => {
    console.error(err);
    this.error.set('Could not load products. Please try again.');
  }
});
```

*Handling a failed request by recording a user-facing message alongside the technical details.*

For handling in the service, `catchError` intercepts the failure:

```typescript
import { catchError, of } from 'rxjs';

getAll(): Observable<Product[]> {
  return this.http.get<Product[]>(this.baseUrl).pipe(
    catchError(err => {
      console.error('Failed to load products', err);
      return of([]);
    })
  );
}
```

*Catching an error in the service and returning an empty array, so the caller receives a valid value instead of a failure.*

`of([])` creates an Observable emitting one value. The subscriber gets an empty list and never sees an error, which is right for a non-critical widget and wrong for a page where the user needs to know something failed. Swallowing errors silently is its own bug.

`HttpErrorResponse` carries the details:

```typescript
catchError((err: HttpErrorResponse) => {
  if (err.status === 0) {
    return throwError(() => new Error('Network unavailable.'));
  }
  if (err.status === 404) {
    return of(null);
  }
  return throwError(() => new Error('Something went wrong.'));
})
```

*Branching on the HTTP status — status 0 means the request never reached the server.*

Status `0` is worth recognizing: it means no response arrived at all — offline, CORS rejection, or DNS failure — rather than a server error.

Two guidelines. **Don't show raw errors to users** — log the technical detail, display something actionable. And **don't swallow errors that matter** — returning an empty array where the user needed data turns a visible failure into a confusing one.

Centralized handling with HTTP interceptors is an Advanced topic and the right long-term answer.

---

## Why Async Data Changes How Templates Render

The consequence that ties all of this together.

With local data, a component has one state: it has the data. With server data, it has four, and only one of them is the one we usually write first:

1. **Loading** — the request is in flight
2. **Error** — it failed
3. **Empty** — it succeeded and there's nothing to show
4. **Populated** — it succeeded and there's data

Handling only state 4 produces a blank screen on slow connections, a blank screen on failure, and a blank screen when there's genuinely nothing — three different problems that look identical to the user.

```html
@if (isLoading()) {
  <app-spinner></app-spinner>
} @else if (error()) {
  <div class="error">
    <p>{{ error() }}</p>
    <button (click)="retry()">Try again</button>
  </div>
} @else {
  @for (product of products(); track product.id) {
    <app-product-card [product]="product"></app-product-card>
  } @empty {
    <p>No products match your search.</p>
  }
}
```

*All four states handled explicitly — this structure applies to essentially every async list in an application.*

There's a second consequence worth naming: **the template renders before the data arrives.** Every binding must survive `null` or `undefined`, which is what optional chaining is for:

```html
<h1>{{ product()?.name }}</h1>
<p>{{ product()?.price | currency }}</p>
```

*Optional chaining in bindings — the template renders before the data exists, so every access must tolerate its absence.*

Without the `?.`, the template throws while loading, and the error appears before the data that would have prevented it. It's the most common template error in data-driven components, and the fix is always the same.

---

## Key Takeaways

- `provideHttpClient()` in `app.config.ts` is required before `HttpClient` can be injected.
- `HttpClient` returns Observables: streams that are lazy, cancellable, and composable. Promises would suffice for one request; cancellation and composition are why Angular uses Observables.
- **Nothing is sent until something subscribes.** With `post()` this means the write silently never happens.
- `get<T>()` types the response for the compiler. It performs no runtime validation — it's a promise, not a proof.
- `subscribe()` gives control over `next`, `error`, and `complete`; the `async` pipe subscribes in the template, unsubscribes automatically, and gives a loading state for free.
- Use `; as value` with the `async` pipe — each separate `| async` creates a separate subscription and a separate request.
- `toSignal()` turns an Observable into a signal so async data composes with `computed()` and `effect()`. Pass `initialValue` to avoid `undefined`.
- `resource()` and `httpResource()` handle signal-dependent fetching with built-in loading and error state. Newer APIs — check the docs for your version.
- Handle errors with `subscribe`'s error handler or `catchError`. Log the detail, show something actionable, and don't silently swallow failures that matter.
- Async data means four template states: loading, error, empty, populated. Handle all four, and use `?.` on bindings that render before data arrives.
