# Lifecycle Hooks

A component has a life: Angular creates it, renders its template, keeps it up to date, and eventually destroys it, for example when an `@if` turns false. At a few points along the way, Angular calls methods on our class if we've defined them. These are **lifecycle hooks**, and they're how we run code at the right moment: load data once the inputs have arrived, touch the DOM once it exists, and clean up before the component goes away.

---

## The Sequence

For the hooks most components use, the order is:

| Step | When it runs |
|---|---|
| `constructor` | The class is instantiated. Inputs are **not** set yet. |
| `ngOnInit` | Once, after Angular has set the inputs for the first time. |
| `ngAfterViewInit` | Once, after the component's template and its child components have been rendered. |
| `ngOnDestroy` | Once, just before Angular destroys the component. |

*The four moments in a component's life that most code cares about.*

A component inside an `@if` makes the sequence easy to watch: when the condition becomes true, the component runs through the first three; when it turns false, `ngOnDestroy` runs; when it turns true again, a brand-new instance starts from the constructor.

Each hook has a matching interface (`OnInit`, `AfterViewInit`, `OnDestroy`) that the class can implement:

```typescript
export class CourseDetail implements OnInit, OnDestroy {
  ngOnInit() { … }
  ngOnDestroy() { … }
}
```

*Declaring the hooks a class uses.*

Angular calls the method whether or not the interface is declared, but declaring it catches typos: without it, a misspelled `ngOnInt()` is just an ordinary method that never runs.

---

## `ngOnInit`: Starting Work

`ngOnInit` is where a component starts doing things: loading its data, starting a timer, kicking off anything that depends on its inputs.

```typescript
export class CourseDetail implements OnInit {
  courseId = input.required<number>();

  private catalog = inject(Catalog);
  protected course = signal<Course | undefined>(undefined);

  ngOnInit() {
    this.course.set(this.catalog.find(this.courseId()));
  }
}
```

*Loading a course by id once the input has arrived.*

Until `ngOnInit` runs, `course()` is `undefined`, so the template guards it:

```html
@if (course(); as course) {
  <h2>{{ course.title }}</h2>
}
```

*Rendering nothing until the course is loaded.*

`as course` gives the block a name for the value the condition produced. Inside the block, TypeScript knows that value isn't `undefined`, which it can't assume about a second call to `course()`.

### Why Not the Constructor

The concrete reason is that **inputs aren't set when the constructor runs.** Angular creates the instance first, then assigns the inputs, then calls `ngOnInit`. Reading a required input in the constructor is caught at build time:

```
NG8118: `courseId` is a required `input` and does not have a value in this context.
```

*The build error for reading a required input from the constructor.*

There's a second reason. The constructor's job is to produce a valid object, which for an Angular class mostly means its `inject()` calls. Keeping side effects such as timers and data loading out of it means the class can be created, in a test for example, without anything starting. A useful division: **the constructor wires up dependencies; `ngOnInit` starts doing things.**

Signal inputs remove some of the old need for `ngOnInit`. A value that's *derived* from an input belongs in a `computed()`, which stays correct for every future value of the input with no hook at all. `ngOnInit` is for one-time *actions*.

---

## `ngOnDestroy` and `DestroyRef`: Cleaning Up

When Angular destroys a component, it removes its DOM and its template's event listeners. What it can't do is undo things the component started *outside* Angular. A timer is the classic example:

```typescript
export class CourseDetail implements OnInit, OnDestroy {
  protected secondsOpen = signal(0);
  private timerId?: number;

  ngOnInit() {
    this.timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
  }

  ngOnDestroy() {
    clearInterval(this.timerId);
  }
}
```

*Starting a timer on init and stopping it on destroy.*

### Why Leaks Happen

`setInterval` registers the callback with the browser, which knows nothing about Angular. Without `ngOnDestroy`, the interval keeps firing after the component is gone, and because its callback refers to the component, the destroyed instance can't be garbage-collected either. Show and hide that component ten times and ten intervals are running, each holding a dead component.

The symptom is an app that's fine at first and gets slower, or starts doing things twice, the longer it's used. It's hard to diagnose because no single screen is wrong.

**Needs cleanup:** `setInterval` and long `setTimeout`s; `addEventListener` on `window`, `document` or anything outside the component's own template; connections such as WebSockets; third-party library instances with a `destroy()` method; and, from the HttpClient unit on, manual subscriptions to long-lived streams.

**Cleans itself up:** event bindings in the template, which go with their elements, and `effect()`s created in a component, which Angular stops when the component is destroyed.

### `DestroyRef`

`DestroyRef` registers cleanup as a callback, without implementing `ngOnDestroy`:

```typescript
export class CourseDetail implements OnInit {
  private destroyRef = inject(DestroyRef);
  protected secondsOpen = signal(0);

  ngOnInit() {
    const timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }
}
```

*Registering the cleanup right next to the setup it undoes.*

`DestroyRef` is injected like a service, so it's obtained in an injection context (a field initializer here) and used later. Its callbacks run when the component is destroyed, just after `ngOnDestroy`.

The benefit is **proximity**. Setup and teardown sit side by side, so it's hard to add one and forget the other, and there's no field like `timerId` kept around only so a different method can find it. `DestroyRef` also works in places that have no `ngOnDestroy` of their own, such as a function that sets something up on a component's behalf. The HttpClient unit builds on it with `takeUntilDestroyed()`, which ends a subscription when its component is destroyed.

---

## `ngAfterViewInit`: When the DOM Exists

`ngAfterViewInit` runs once, after the component's template and all its child components have been rendered. It's the first moment the component's DOM actually exists, so it's where code that needs real elements belongs: measuring an element's size, focusing an input, or handing an element to a third-party library such as a chart.

```typescript
export class CourseDetail implements AfterViewInit {
  ngAfterViewInit() {
    console.log('Course detail is on screen');
  }
}
```

*A hook that runs once the view is rendered.*

The view has already been rendered when this hook runs. If it needs to change what the template shows, it should set a **signal**: Angular sees the change and renders the component again. A plain property changed here may simply never appear.

---

## The Remaining Hooks

Angular has five more hooks. Most components never need them:

- **`ngOnChanges`** runs before `ngOnInit` and whenever a decorator-based input changes (see the callout below).
- **`ngDoCheck`** runs every time Angular checks the component, for custom change detection.
- **`ngAfterContentInit`** runs once, after content projected with `<ng-content>` is ready.
- **`ngAfterContentChecked`** and **`ngAfterViewChecked`** run after *every* check of the projected content and of the view.

The `Init` hooks run once; `ngDoCheck` and the `Checked` hooks run on every check, so any real work inside them slows the whole app. Treat them as a last resort.

> **In older code:** components react to input changes in `ngOnChanges(changes: SimpleChanges)`, which receives each changed input's `currentValue`, `previousValue` and `firstChange`. With signal inputs, a value derived from an input is a `computed()`, as in `isFull = computed(() => this.course().seatsLeft === 0)`, and a side effect that should follow an input goes in an `effect()`.

---

## Key Takeaways

- Hooks run in order: `constructor`, `ngOnInit`, `ngAfterViewInit`, and finally `ngOnDestroy`. A component recreated by an `@if` starts the sequence again with a new instance.
- Inputs aren't set in the constructor. Use the constructor for `inject()`, and `ngOnInit` to start work. Derived values belong in `computed()`, not a hook.
- `ngOnDestroy` releases what Angular can't: intervals, global listeners, connections and third-party instances. Skipping it leaks memory and duplicates work.
- `DestroyRef.onDestroy()` registers cleanup next to its setup, and runs just after `ngOnDestroy`.
- `ngAfterViewInit` is the first point the component's DOM exists. To change what the template shows from there, set a signal.
- `ngDoCheck` and the `Checked` hooks run on every check and are rarely needed; `ngOnChanges` is replaced by `computed()` and `effect()` with signal inputs.
