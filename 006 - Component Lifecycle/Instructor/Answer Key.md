# Answer Key: Component Lifecycle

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
