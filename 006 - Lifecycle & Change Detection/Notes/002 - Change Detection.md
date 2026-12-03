# Signals & Reactivity

A **signal** is a value that knows who is reading it. That's the whole idea, and everything else follows from it.

Signals are the most significant addition to Angular in years, and they change how we hold state, how derived values stay correct, and how Angular decides what to update. These notes build up from the problem they solve.

---

## What "Reactive State" Means

A plain property is inert. It holds a value, and when we change it, nothing else happens:

```typescript
export class Cart {
  items: Product[] = [];
  total = 0;
}
```

*Plain properties — `total` was correct when it was assigned and has no relationship to `items` afterward.*

Push an item onto `items` and `total` is now wrong. It stays wrong until something recalculates it, and remembering to do that at every mutation site is our job. Miss one and we have a bug that shows the user a stale number.

This is the same problem from the Intro notes — data and its dependents drifting apart — one level in. There, the DOM went stale relative to our variables. Here, our own derived values go stale relative to their sources.

**Reactive state** means declaring the *relationship* once and letting the system maintain it. Instead of "total is 47.98," we say "total is the sum of the item prices," and it's true forever, for every future value of `items`. We stop maintaining values and start maintaining relationships.

The mechanism is **dependency tracking**. When a signal is read, it records who read it. When it changes, it tells them. No manual subscription, no wiring — just reading a value creates the link.

---

## `signal()` — Creating and Changing State

```typescript
import { signal } from '@angular/core';

export class Counter {
  count = signal(0);
  user = signal<User | null>(null);
  items = signal<Product[]>([]);
}
```

*Creating signals — the initial value determines the type, and an explicit type parameter is available where inference isn't enough.*

### Reading

Call the signal like a function:

```typescript
console.log(this.count());        // 0
```

*Reading a signal's current value by calling it.*

Same in a template:

```html
<p>Count: {{ count() }}</p>
<p>Doubled: {{ count() * 2 }}</p>
```

*Reading signals in a template — the parentheses are required, and forgetting them is the most common signal mistake.*

Those parentheses matter. `{{ count }}` without them renders the signal *function itself*, which appears as something like `function signalFn()` on the page. No error, just visibly wrong output. When a template shows something bizarre where a number should be, check for missing parentheses first.

Calling a signal isn't just a getter, and this is the part that makes signals work. Reading a signal inside a **reactive context** — a template, a `computed()`, an `effect()` — registers a dependency. The signal remembers that this consumer read it, and notifies it on change. That registration is invisible and automatic, and it's the entire mechanism.

### Writing

Two methods, and choosing correctly matters:

```typescript
this.count.set(5);                          // replace the value outright
this.count.update(current => current + 1);  // derive from the current value
```

*`set()` assigns a new value; `update()` computes the new value from the old one.*

Use `set()` when the new value is known independently. Use `update()` when it depends on what's already there — an increment, a toggle, adding to a list. `update()` is safer for the latter because it can't read a stale value.

For objects and arrays, **always produce a new value rather than mutating**:

```typescript
// Wrong — the signal never notices
this.items().push(newProduct);

// Right — a new array, so the signal sees a change
this.items.update(list => [...list, newProduct]);
```

*Adding to an array signal — mutating the existing array leaves the signal's value reference unchanged, so nothing is notified.*

Signals detect change by comparing the new value to the old with reference equality by default. `push()` mutates in place, the reference is identical, and the signal concludes nothing happened. This is the single most common signals bug, and it's quiet — the data is genuinely updated, and the screen simply doesn't move.

The same applies to objects:

```typescript
this.user.update(u => ({ ...u!, name: 'Updated' }));
```

*Updating one property of an object signal by spreading into a new object.*

---

## `computed()` — Derived Values

A **computed signal** derives its value from other signals and stays correct automatically:

```typescript
import { signal, computed } from '@angular/core';

export class Cart {
  items = signal<Product[]>([]);

  itemCount = computed(() => this.items().length);
  subtotal = computed(() => this.items().reduce((sum, p) => sum + p.price, 0));
  tax = computed(() => this.subtotal() * 0.08);
  total = computed(() => this.subtotal() + this.tax());
  isEmpty = computed(() => this.itemCount() === 0);
}
```

*Computed signals forming a dependency chain — each derives from signals it reads, and a change to `items` correctly updates all of them.*

Change `items` once and every one of these is correct. We never recalculate anything, and there's no possible state in which `total` disagrees with `subtotal`.

The dependencies are discovered by *reading*, not declared. `tax` reads `subtotal()`, so Angular knows `tax` depends on `subtotal`, which depends on `items`. Add a signal to the computation later and the dependency is picked up automatically — there's no list to keep in sync.

Computed signals are read exactly like any other signal:

```html
<p>{{ itemCount() }} items — {{ total() | currency }}</p>
```

*Reading computed signals in a template, indistinguishable from reading a plain signal.*

### Two Properties Worth Knowing

**They're lazy.** A computed signal doesn't calculate until something reads it. A computed that nothing displays costs nothing.

**They're cached.** Once calculated, the value is stored and returned on subsequent reads. It recalculates only when a dependency actually changes. Read `total()` five times in a template and the reduce runs once.

Together these make computed signals dramatically better than calling a method from a template. This:

```html
<p>{{ calculateTotal() }}</p>
```

*A method call in a template — re-executes on every change detection cycle, whether or not anything relevant changed.*

runs the calculation constantly. The computed version runs it when the data changes and never otherwise.

### Read-Only

Computed signals have no `set()` or `update()`. Their value is defined entirely by their computation, and the only way to change it is to change an input. That's not a limitation to work around — it's what makes derived state trustworthy.

### Keep Them Pure

A computed should read signals and return a value. Nothing else. No HTTP calls, no writing to other signals, no logging, no mutation. Angular may evaluate a computed at unpredictable times, and skip it entirely when nothing reads it. Side effects in that environment fire unpredictably or not at all.

---

## `effect()` — Side Effects

An **effect** runs a function when the signals it reads change:

```typescript
import { effect } from '@angular/core';

export class Settings {
  theme = signal<'light' | 'dark'>('light');

  constructor() {
    effect(() => {
      localStorage.setItem('theme', this.theme());
      document.body.className = this.theme();
    });
  }
}
```

*An effect syncing a signal to `localStorage` and the document body — it runs once initially and again on every change to `theme`.*

Dependency tracking works as it does everywhere else: the effect read `theme()`, so it re-runs when `theme` changes. Effects run once on creation and then on each change to any signal they read.

Effects must be created in an **injection context** — a constructor or a field initializer — so Angular can clean them up when the component is destroyed. Creating one in a method throws, unless we pass an injector explicitly.

### Why Effects Are Easy to Misuse

Effects are the escape hatch out of the reactive system, and reaching for one is usually a sign we've modeled something as a side effect that isn't.

**Don't use an effect to derive state.** This is the most common misuse:

```typescript
// Wrong
effect(() => {
  this.total.set(this.subtotal() + this.tax());
});

// Right
total = computed(() => this.subtotal() + this.tax());
```

*Deriving a value with an effect versus a computed — the computed version is lazy, cached, glitch-free, and cannot be written from anywhere else.*

The effect version works, and it's worse in every respect: it computes eagerly whether or not anything reads it, `total` is now writable by anything, and we've introduced an intermediate state where `subtotal` has updated but `total` hasn't. **If the code is `someSignal.set(...)` inside an effect, it should almost certainly be a `computed()`.**

**Writing to signals inside effects can loop.** An effect that reads signal A and writes signal B, where something else derives A from B, is an infinite cycle. Angular guards against some of these and cannot catch all of them.

**Effects run outside our control.** They're scheduled, not synchronous. Code that depends on an effect having already run is fragile.

### When an Effect Is Right

Genuine synchronization with something outside Angular's reactive world:

- Writing to `localStorage` or `sessionStorage`
- Logging or analytics
- Driving a non-Angular library — a chart, a map, a rich text editor
- Manual DOM work that bindings can't express

The test: is this producing a *value* (use `computed`), or reaching *outside* the application (use `effect`)? Values are computed; the outside world gets effects.

---

## `input()`, `output()`, and `model()`

The signal-based replacements for the decorators from the previous notes.

### `input()`

```typescript
import { input } from '@angular/core';

export class ProductCard {
  product = input.required<Product>();
  showPrice = input(true);
  discount = input(0, { transform: (v: string | number) => Number(v) });
}
```

*Signal inputs — required, defaulted, and with a transform applied to incoming values.*

The parent's binding is unchanged: `[product]="item"`. Inside the component, `product` is a read-only signal, so we read it as `product()`.

Three concrete gains over `@Input()`:

- `input.required<T>()` gives a properly typed required input with no `!` assertion.
- Signal inputs compose with `computed()` directly, so derived values react to input changes without `ngOnChanges`.
- Inputs are read-only from inside the component — the compiler now enforces the rule from the last notes.

```typescript
export class ProductCard {
  product = input.required<Product>();

  displayName = computed(() => this.product().name.toUpperCase());
  isExpensive = computed(() => this.product().price > 100);
}
```

*Deriving values from a signal input — these stay correct as the parent passes new values, with no lifecycle hook involved.*

### `output()`

```typescript
import { output } from '@angular/core';

export class ProductCard {
  addedToCart = output<Product>();
  dismissed = output<void>();

  onAdd() {
    this.addedToCart.emit(this.product());
  }
}
```

*Signal-based outputs — same `emit()` call and same parent binding as `EventEmitter`, with a simpler API.*

Outputs aren't signals despite the name; events are moments, not values. `output()` is a leaner replacement for `EventEmitter` with a smaller API surface and no RxJS underneath.

### `model()`

A **model input** is readable *and* writable by the child, and it supports two-way binding:

```typescript
import { model } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `
    <button (click)="value.update(v => v - 1)">−</button>
    <span>{{ value() }}</span>
    <button (click)="value.update(v => v + 1)">+</button>
  `
})
export class Counter {
  value = model(0);
}
```

*A model input — the child both reads and writes it, and changes propagate back to the parent automatically.*

```html
<app-counter [(value)]="quantity"></app-counter>
```

*The parent using two-way binding on a model input — this is the same `[(...)]` syntax as `ngModel`, now on our own component.*

`model()` creates the input and its matching `valueChange` output together, which is exactly what the banana-in-a-box syntax expands to.

This is a deliberate exception to unidirectional flow, and the exception is narrow. `model()` is for components whose entire purpose is editing a single value — a form control, a slider, a toggle. Anything else should use `input()` plus `output()`, so the parent stays in control of its data.

---

## Signals vs. Plain Properties

Plain properties still work. Angular hasn't deprecated them, and much production Angular uses them exclusively. So when does the difference actually show up?

```typescript
export class Cart {
  items: Product[] = [];                    // plain
  itemsSignal = signal<Product[]>([]);      // signal
}
```

*The same state held two ways — both render correctly in a template today.*

**Where they behave identically:** displaying a value in a template under default change detection. Both update the screen.

**Where signals differ:**

- **Derived values.** With a plain property, `total` is a method that re-runs constantly or a value we must remember to recalculate. With a signal, `computed()` handles it.
- **Under `OnPush`.** With plain properties, `OnPush` components need manual `markForCheck()` calls in async callbacks. Signals notify Angular themselves.
- **Zoneless applications.** Angular can now run without Zone.js, which means no automatic change detection on arbitrary browser events. Signals are how Angular knows anything changed. Plain properties may not update the screen at all.
- **Update precision.** A plain property change causes Angular to check a component's bindings. A signal change updates the specific bindings that read it.

The practical guidance for new code: **use signals for state that appears in a template or feeds a derived value.** Use plain properties for constants, configuration, and internal values nothing displays. When in doubt, a signal is rarely the wrong choice.

---

## How Signals Change Change Detection

Recall the model from the Intro notes: something triggers a check, Angular walks the component tree from the root, and compares every binding in every component.

That's **Zone.js**-based change detection. Zone.js patches the browser's async APIs — `setTimeout`, `addEventListener`, `fetch` — so Angular is notified whenever any of them completes. Reliable, and blunt: a click on one button triggers a check of the entire tree, because Angular has no idea what changed.

Signals allow something much better. A signal knows exactly which templates read it. So when it changes, Angular doesn't need to search:

```
Zone-based:  something happened → check every component → find the differences

Signal-based: this signal changed → these three bindings read it → update those
```

*The difference in approach — a broad search for changes versus direct notification of the specific bindings affected.*

This is **fine-grained reactivity**. The work is proportional to what actually changed rather than to the size of the application, which is what lets large Angular apps stay fast.

### Zoneless Angular

Because signals report their own changes, Zone.js becomes unnecessary — and Angular now supports running without it:

```typescript
import { provideZonelessChangeDetection } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection()]
};
```

*Enabling zoneless change detection — Angular relies on signals and its own notifications instead of Zone.js.*

The benefits are a smaller bundle (Zone.js is dropped), faster startup, and less overhead per interaction. Zoneless change detection was introduced as developer preview in Angular 18 and stabilized in Angular 20; it's the direction Angular is heading, though Zone.js remains the default in existing projects.

The catch: in a zoneless app, state that isn't a signal may not trigger an update. This is the strongest practical argument for reaching for signals by default in new code — it keeps the door to zoneless open.

### `OnPush`

Between the two sits `ChangeDetectionStrategy.OnPush`, which tells Angular to check a component only when its inputs change by reference, an event fires within it, or a signal it reads changes:

```typescript
@Component({
  selector: 'app-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-card.html'
})
export class ProductCard { }
```

*Opting a component into `OnPush`, so Angular skips checking it unless something it depends on demonstrably changed.*

`OnPush` is where the mutation warnings from earlier become concrete. Mutating an input object leaves its reference unchanged, `OnPush` sees no change, and the component doesn't update. Combined with signals, `OnPush` is nearly free to adopt and is the common recommendation for new components.

---

## Inspecting Updates with Angular DevTools

**Angular DevTools** is a browser extension for Chrome and Firefox that adds two tabs to the developer tools.

The **Components** tab shows the live component tree, and selecting a component displays its current properties, inputs, and signal values. Values are editable in place, which is a fast way to test how a component renders under different data without touching code.

The **Profiler** is where change detection becomes visible. Record while interacting with the app, and it shows each change detection cycle, which components were checked, and how long each took.

This is the tool that makes the abstract concrete. Profile a plain Zone-based app and watch a single click light up components all over the tree. Convert those components to signals with `OnPush`, profile again, and see the same click touch only what it should. It's also the fastest way to diagnose slowness: a component appearing repeatedly in the profiler with a long duration is usually doing work in a template binding that belongs in a `computed()`.

---

## Key Takeaways

- A signal is a value that tracks who reads it, so it can notify them when it changes. Reading it in a reactive context registers the dependency automatically.
- Read a signal by calling it: `count()`. Missing parentheses in a template render the function itself, with no error.
- `set()` replaces a value; `update()` derives from the current one. Always produce new arrays and objects — mutating leaves the reference unchanged, so nothing is notified.
- `computed()` declares derived values that stay correct automatically. They're lazy, cached, read-only, and must stay pure.
- `effect()` is for synchronizing with the world outside Angular — storage, logging, third-party libraries. Setting a signal inside an effect almost always means a `computed()` was wanted.
- `input()`, `output()`, and `model()` are the signal-based component APIs. `input.required<T>()` needs no `!`, signal inputs compose with `computed()`, and `model()` enables two-way binding for value-editing components.
- Signals and plain properties both render today. Signals matter for derived values, `OnPush`, zoneless apps, and update precision. Prefer signals for anything a template displays.
- Zone-based change detection checks the whole tree on any event; signals notify the exact bindings that depend on them. That fine-grained model is what makes zoneless Angular possible.
- Angular DevTools shows the component tree and profiles change detection — the fastest way to see which components are being checked and why.
