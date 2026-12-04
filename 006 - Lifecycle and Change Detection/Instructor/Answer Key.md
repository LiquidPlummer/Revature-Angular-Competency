# Answer Key: Lifecycle and Change Detection

## 001 - Lifecycle Hooks

**Q1:** Why does a component start its work in `ngOnInit` rather than in its constructor?

**A:** **Inputs aren't set when the constructor runs.** Angular instantiates the class, then assigns its inputs, then calls **`ngOnInit`**, once. Work that depends on an input, such as loading a course by id, can only run correctly from `ngOnInit`. Angular catches the mistake for required inputs at build time: `NG8118: courseId is a required input and does not have a value in this context.` There's also a design reason: the constructor's job is to produce a valid object, which for an Angular class means its `inject()` calls. Keeping side effects out of it means the class can be created, for example in a test, without anything starting. **The constructor wires up dependencies; `ngOnInit` starts doing things.**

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

Discussion point: a component inside an `@if` is destroyed when the condition turns false, and a **new instance** runs constructor and `ngOnInit` again when it turns true.

---

**Q2:** Why does a `setInterval` started by a component keep running after the component is destroyed, and what does that cost the app over time?

**A:** Destroying a component removes its DOM and its template's listeners, but `setInterval` is registered with the **browser**, which knows nothing about Angular. Unless the component calls `clearInterval`, the callback keeps firing. Because the callback refers to the component, the destroyed instance also can't be garbage-collected. Every time the component is shown again, another interval starts, so work and memory pile up: a **memory leak**. The symptom is an app that's fine at first and gets slower, or does things twice, the longer it's used, with no single screen visibly wrong.

Discussion point: the same applies to `addEventListener` on `window` or `document`, WebSocket connections, third-party library instances, and, from the HttpClient unit on, manual subscriptions to long-lived streams. Template event bindings and `effect()`s clean themselves up.

---

**Q3:** What does registering cleanup with `DestroyRef.onDestroy()` offer over putting the same code in `ngOnDestroy`?

**A:** **Proximity.** With **`DestroyRef`**, the teardown is registered right next to the setup it undoes, so it's hard to add one and forget the other, and values like a timer id can stay local variables instead of fields kept only so another method can find them. `DestroyRef` is injected like a service, and its callbacks run when the component is destroyed, just after `ngOnDestroy`. It also works in code that has no `ngOnDestroy` of its own, such as a helper function that sets something up on a component's behalf.

```typescript
private destroyRef = inject(DestroyRef);

ngOnInit() {
  const timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
  this.destroyRef.onDestroy(() => clearInterval(timerId));
}
```

Discussion point: the HttpClient unit builds on this with `takeUntilDestroyed()`.

---

**Q4:** Why does code that needs the component's rendered elements belong in `ngAfterViewInit`, and how should that hook change what the template shows?

**A:** **`ngAfterViewInit`** runs once, after the component's template and all its child components have been rendered, so it's the first moment the component's DOM exists. In `ngOnInit` the inputs are set but the template hasn't been rendered, so a query for an element finds nothing. Measuring an element, focusing an input, or handing an element to a library such as a chart belongs in `ngAfterViewInit`. Because the view has already been rendered when the hook runs, changing the display from there should go through a **signal**, which tells Angular to render the component again; a plain property changed there may never appear.

Discussion point: across a parent and child, initialization runs top-down but `ngAfterViewInit` runs bottom-up: a parent's view isn't finished until its children are rendered.

---

**Q5:** With signal inputs, why is a value derived from an input better expressed as a `computed()` than recalculated in a lifecycle hook?

**A:** `ngOnInit` runs **once**, so a value derived there goes stale when the input later changes. A **`computed()`** tracks the input signal and recalculates whenever it changes, so it stays correct for every future value with no hook at all. Hooks are for one-time **actions**: loading data, starting a timer.

```typescript
isFull = computed(() => this.course().seatsLeft === 0);
```

Discussion point: older code reacts to input changes in `ngOnChanges(changes: SimpleChanges)`, reading `currentValue`, `previousValue` and `firstChange`. With signal inputs, derived values become `computed()` and side effects that should follow an input go in an `effect()`.

---

## 002 - Change Detection

**Q1:** In a zoneless app, why does a signal changed inside a timer update the screen while a plain property changed the same way doesn't?

**A:** **Change detection** in a **zoneless** app runs only when Angular is told something relevant happened: an event bound in a template fires, a signal read by a template changes, a component gets a new input value, or something marks a component explicitly, such as the `async` pipe. A signal records which templates read it, so changing it notifies Angular and schedules an update for those components. A plain property assignment notifies nobody, so the screen stays stale, with no error, until something else happens to refresh that component.

Discussion point: older apps use **Zone.js**, which patches browser APIs such as `setTimeout` and `addEventListener` so Angular runs a pass after any asynchronous activity. Zoneless apps drop that overhead and rely on signals to say what changed.

---

**Q2:** What gives an OnPush component a reason to be checked, and why is it safe for Angular to skip it otherwise?

**A:** In Angular 22 every component is **OnPush** by default. It's checked only when:

- one of its **inputs** receives a new value, compared **by reference**;
- a **signal** its template reads changes;
- an **event** bound in its own template, or a descendant's, fires (which marks it and its ancestors);
- it's **marked explicitly**, for example by the `async` pipe.

Skipping it is safe because, if none of those happened, nothing its template depends on can have changed, provided data is updated immutably and held in signals. A click in one corner of a large app checks that component and its ancestors and leaves everything else alone.

Discussion point: `changeDetection: ChangeDetectionStrategy.Eager` opts a component out, checking it on every pass that reaches it. Before Angular 22 that was the default, named `ChangeDetectionStrategy.Default`.

---

**Q3:** A parent mutates an object it already passed to a child as an input. Why does the parent's own template update while the OnPush child keeps showing the old value?

**A:** The click happened in the **parent's** template, so the parent was marked and checked, and its bindings read the new value. The child's input received the **same object reference** as before, so OnPush sees no new input value, and no signal it reads changed. The child is never checked and keeps its old DOM. Any `computed()` built on the object is stale too, since its signal still holds the same object. The fix is to produce a **new object**, ideally in a signal:

```typescript
// Mutation: the child never hears about it
this.course.seatsLeft--;

// A new object: the child receives a new input value
this.course.update((c) => ({ ...c, seatsLeft: c.seatsLeft - 1 }));
```

Discussion point: it's the mirror of the Component Communication rule that a child mustn't mutate its parent's object. Immutable updates satisfy every reference check at once: signals, `computed()`, pure pipes and OnPush inputs.

---

**Q4:** How do signals let Angular do work in proportion to what changed rather than to the size of the app?

**A:** When a template reads a signal, the signal records that component as a **dependent**. When the signal changes, Angular marks **exactly those components** and schedules an update; the pass walks down to them and refreshes them, skipping OnPush components nothing marked. Without that information, a framework has to check everything to find what differs. With it, Angular is told where the changes are.

```
Without precise information:  something happened  →  check everything  →  find what differs
With signals:                 enrolled changed     →  mark its readers  →  refresh only them
```

Discussion point: Angular DevTools' **Profiler** makes this visible, showing which components each pass checked and how long each took. A component checked far more often than expected, or slow each time, usually has work in a template binding that belongs in a `computed()`.
