# Component Lifecycle

Angular creates a component, renders it, updates it as data changes, and eventually destroys it. At specific points in that sequence it calls methods on our class if we've defined them. These are **lifecycle hooks**, and they're how we run code at the right moment.

---

## The Hook Sequence

In order, from creation to destruction:

| Hook | When it runs |
|---|---|
| `constructor` | The class is instantiated. Inputs are **not** yet set. |
| `ngOnChanges` | Before `ngOnInit`, and again whenever an input changes. |
| `ngOnInit` | Once, after the first `ngOnChanges`. Inputs are available. |
| `ngDoCheck` | On every change detection cycle. |
| `ngAfterContentInit` | Once, after projected content is initialized. |
| `ngAfterContentChecked` | After every check of projected content. |
| `ngAfterViewInit` | Once, after the component's view and children are initialized. |
| `ngAfterViewChecked` | After every check of the view and children. |
| `ngOnDestroy` | Just before Angular destroys the component. |

Most components use two of these: `ngOnInit` and `ngOnDestroy`. Several of the rest exist for specialized situations, and a few should be avoided unless there's no alternative.

Note the pattern in the names. `Init` hooks run once; `Checked` hooks run on every change detection cycle. **Content** refers to projected content (`<ng-content>`); **View** refers to the component's own template and children.

---

## `ngOnInit` — Setup

This is where component initialization belongs:

```typescript
import { Component, OnInit, inject, input, signal } from '@angular/core';

export class ProductDetail implements OnInit {
  private productService = inject(ProductService);

  productId = input.required<number>();
  product = signal<Product | null>(null);

  ngOnInit() {
    this.productService.getById(this.productId())
      .subscribe(p => this.product.set(p));
  }
}
```

*Fetching data in `ngOnInit`, where the component's inputs are guaranteed to be populated.*

Implementing the `OnInit` interface is optional — Angular calls the method whether or not the interface is declared. Declaring it is still worth doing: it makes the intent explicit and catches typos, since `ngOnInt()` would otherwise be a silently dead method.

### Why Not the Constructor

The reason is concrete: **inputs are not set when the constructor runs.**

Angular constructs the component first, then assigns inputs, then calls `ngOnInit`. So:

```typescript
export class ProductDetail {
  @Input() productId!: number;

  constructor() {
    console.log(this.productId);    // undefined, always
  }

  ngOnInit() {
    console.log(this.productId);    // the value from the parent
  }
}
```

*The gap between construction and input assignment — any setup depending on inputs must wait for `ngOnInit`.*

Fetching in the constructor would request `/api/products/undefined`. That's the whole reason `ngOnInit` exists.

There's a second, softer reason. The constructor's job is to establish a valid object, and dependency injection happens there. Keeping side effects — HTTP calls, subscriptions, timers — out of it means the class can be constructed in a test without triggering any of them.

**A useful division: the constructor wires up dependencies; `ngOnInit` starts doing things.**

### With Signal Inputs

Signal inputs plus `computed()` remove the need for `ngOnInit` in many cases, since derived values recalculate automatically:

```typescript
export class ProductCard {
  product = input.required<Product>();

  displayName = computed(() => this.product().name.toUpperCase());
  isOnSale = computed(() => this.product().salePrice != null);
}
```

*Deriving values from signal inputs — no lifecycle hook needed, and correct for every future input value.*

`ngOnInit` is still the place for one-time side effects like an initial fetch.

---

## `ngOnChanges` and `SimpleChanges`

Runs whenever a parent updates a decorator-based input — before `ngOnInit` on the first pass, and on every subsequent change:

```typescript
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

export class ProductDetail implements OnChanges {
  @Input() productId!: number;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['productId'] && !changes['productId'].firstChange) {
      this.loadProduct(changes['productId'].currentValue);
    }
  }
}
```

*Reacting to a changed input — the `firstChange` check avoids duplicating work that `ngOnInit` already does.*

`SimpleChanges` is an object keyed by input name, each entry holding:

- `currentValue` — the new value
- `previousValue` — the old value
- `firstChange` — `true` on the initial assignment

The `firstChange` guard is the usual pattern, since `ngOnChanges` fires before `ngOnInit` and both would otherwise trigger the same load.

### Its Limitation

`ngOnChanges` fires only when an input's **reference** changes. A parent that mutates a property of an object it already passed doesn't trigger it:

```typescript
// In the parent — does NOT trigger the child's ngOnChanges
this.selectedProduct.price = 19.99;

// Does trigger it
this.selectedProduct = { ...this.selectedProduct, price: 19.99 };
```

*Why immutable updates matter — only a new reference is detected as a change.*

The same reference-equality rule as `OnPush`, pure pipes, and signals. Immutable updates satisfy all of them at once.

### The Signal Alternative

With signal inputs, `ngOnChanges` is largely unnecessary. Derived values use `computed()`, and side effects use `effect()`:

```typescript
export class ProductDetail {
  private productService = inject(ProductService);

  productId = input.required<number>();
  product = signal<Product | null>(null);

  constructor() {
    effect(() => {
      this.productService.getById(this.productId())
        .subscribe(p => this.product.set(p));
    });
  }
}
```

*Refetching when a signal input changes — the effect tracks `productId` automatically, covering both the initial load and every subsequent change.*

This handles the first load and all later changes with no `firstChange` check and no `SimpleChanges` object. For data loading specifically, Angular's `resource()` API is purpose-built for this pattern and worth looking into once the basics are comfortable.

---

## `ngOnDestroy` — Cleanup

Runs just before Angular destroys the component. This is where we release anything that would otherwise outlive it:

```typescript
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

export class LiveFeed implements OnInit, OnDestroy {
  private subscription?: Subscription;
  private intervalId?: number;

  ngOnInit() {
    this.subscription = this.feedService.updates$.subscribe(u => this.handle(u));
    this.intervalId = window.setInterval(() => this.refresh(), 30_000);
    window.addEventListener('resize', this.onResize);
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    clearInterval(this.intervalId);
    window.removeEventListener('resize', this.onResize);
  }

  private onResize = () => { /* … */ };
}
```

*Cleaning up a subscription, an interval, and a global event listener — each was created in `ngOnInit` and released here.*

### Why Leaks Happen

Angular destroys the component and removes its DOM. What it cannot do is reach into things the component registered elsewhere.

An interval registered with `setInterval` lives on the `window` object. Angular has no knowledge of it. When the component is destroyed, the interval keeps firing, and its callback still holds a reference to the component instance — so the component can't be garbage collected either. Navigate to that route ten times and there are ten intervals running, each holding a dead component.

The same applies to Observable subscriptions, `addEventListener` on `window` or `document`, WebSocket connections, and callbacks registered with third-party libraries.

The symptom is characteristic: an app that's fine at first and degrades the longer it's used. Memory climbs, interactions slow, and duplicate network requests appear. It's hard to diagnose because nothing is wrong with any single page.

### What Needs Cleanup, and What Doesn't

**Needs cleanup:**

- Manual `.subscribe()` calls on long-lived Observables
- `setInterval` and `setTimeout`
- `addEventListener` on anything outside the component's own template
- WebSocket and EventSource connections
- Third-party library instances with a `destroy()` method

**Doesn't need cleanup:**

- Observables unwrapped with the `async` pipe — it unsubscribes itself
- `HttpClient` calls, which complete after one emission
- Event bindings in the template — Angular removes them with the element
- `effect()` created in an injection context — Angular tears it down automatically

That first exemption is why the `async` pipe is worth preferring: it eliminates an entire category of bug by construction.

### `takeUntilDestroyed`

For subscriptions, Angular offers something cleaner than manual bookkeeping:

```typescript
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class LiveFeed {
  constructor() {
    this.feedService.updates$
      .pipe(takeUntilDestroyed())
      .subscribe(u => this.handle(u));
  }
}
```

*Automatically completing a subscription when the component is destroyed — no `ngOnDestroy`, no stored `Subscription`.*

Called in an injection context, it finds the component's destroy signal itself. Outside one, pass a `DestroyRef` explicitly. This is the preferred approach for new code, and it scales better than tracking half a dozen subscriptions by hand.

### `DestroyRef`

For non-subscription cleanup, `DestroyRef` allows registering a callback without implementing the hook:

```typescript
import { DestroyRef, inject } from '@angular/core';

export class Timer {
  constructor() {
    const id = setInterval(() => this.tick(), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
```

*Registering cleanup next to the setup it undoes — easier to keep correct than a separate `ngOnDestroy` method.*

The real benefit is proximity. Setup and teardown sit together, so it's much harder to add one and forget the other.

---

## The Remaining Hooks

Less common, and worth recognizing.

### `ngAfterViewInit`

Runs once, after the component's template and all child components are initialized. This is the first moment the rendered DOM actually exists, so it's where DOM measurement and third-party library initialization belong:

```typescript
export class Chart implements AfterViewInit {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  ngAfterViewInit() {
    new ChartLibrary(this.canvas().nativeElement, this.config);
  }
}
```

*Initializing a third-party library against a real DOM element, which only exists once the view has been created.*

One thing to watch: changing a bound property here can throw `ExpressionChangedAfterItHasBeenCheckedError` in development mode. Angular has already checked those bindings for this cycle, and changing them makes the check stale. Usually it means the work belongs in `ngOnInit`, or that the value should be a signal.

### `ngAfterContentInit`

The same idea for projected content — content passed in via `<ng-content>` is ready. Used mainly by components that need to inspect or coordinate what was projected into them, like a tabs component finding its tab children.

### `ngDoCheck`, `ngAfterContentChecked`, `ngAfterViewChecked`

All three run on **every change detection cycle** — potentially hundreds of times per second. They exist for custom change detection in unusual situations, most often deep comparison of mutable objects.

Treat these as a last resort. Any nontrivial work inside them affects the whole application's responsiveness, and the problems they solve are usually better solved by immutable updates or signals.

---

## Hooks and Signals

Signals have narrowed the role of lifecycle hooks considerably:

| Traditional approach | Signal-based approach |
|---|---|
| `ngOnChanges` to recompute derived values | `computed()` |
| `ngOnChanges` to react to input changes | `effect()` or `resource()` |
| `ngOnInit` to initialize derived state | `computed()`, evaluated lazily |
| `ngOnDestroy` to unsubscribe | `takeUntilDestroyed()` |
| `ngOnDestroy` for other cleanup | `DestroyRef.onDestroy()` |

`ngOnInit` remains genuinely useful for one-time side effects, and the hooks are neither deprecated nor going away. But for a new signal-based component, needing several of them is a hint that state is being managed imperatively where it could be declared.

---

## Key Takeaways

- Hooks run in a fixed order: constructor → `ngOnChanges` → `ngOnInit` → (checks) → `ngOnDestroy`. `Init` hooks run once; `Checked` hooks run on every cycle.
- Inputs are `undefined` in the constructor and populated by `ngOnInit`. That gap is the reason `ngOnInit` exists.
- Keep the constructor to dependency injection; put side effects in `ngOnInit` so the class can be constructed in tests without triggering them.
- `ngOnChanges` receives a `SimpleChanges` object with `currentValue`, `previousValue`, and `firstChange`. It fires only on reference changes, not mutations.
- `ngOnDestroy` releases anything Angular can't: manual subscriptions, intervals, global listeners, sockets, third-party instances. Skipping it leaks memory and produces apps that degrade over a session.
- The `async` pipe, `HttpClient` calls, template event bindings, and injected `effect()`s clean themselves up.
- `takeUntilDestroyed()` and `DestroyRef.onDestroy()` are the modern alternatives to manual cleanup, and keep teardown next to setup.
- `ngAfterViewInit` is the first point the rendered DOM exists — the place for measurement and third-party initialization.
- `ngDoCheck` and the `Checked` hooks run constantly and should be a last resort.
- Signals replace most uses of `ngOnChanges` with `computed()` and `effect()`.
