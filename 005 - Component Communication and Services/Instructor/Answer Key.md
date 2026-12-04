# Answer Key: Component Communication and Services

## 001 - Inputs, Outputs and Models

**Q1:** What does "data flows down, events flow up" guarantee about who owns a piece of data, and why does that make a wrong value easier to track down?

**A:** **Unidirectional data flow** means a parent passes data to a child through **inputs**, a child reports interactions through **outputs**, and a child never changes its parent's data directly. So every piece of data has **one owner**: the component that declares it. When a value is wrong, only its owner can have changed it, so the search is bounded. Without the rule, any component holding a reference could have modified it, and finding the culprit means reading the whole tree.

```
CourseList  (owns the catalog)
    │ data down   ▲ events up
CourseCard  (displays one course, reports clicks)
```

---

**Q2:** Why is a child component that only receives inputs and emits outputs easier to reuse than one that knows about its parent?

**A:** Such a child depends only on its own **inputs and outputs**, which act as its public contract. It knows nothing about who supplies the data or what happens after it emits, so it can be dropped into any parent that provides the inputs and handles the outputs. A child that reaches into a specific parent only works inside that parent. That's the difference between a reusable component and code that was merely extracted into another file.

---

**Q3:** Why is `input.required()` better than giving an input a default for data the component can't work without?

**A:** A **required input** makes leaving it out a **build error**, `NG8008: Required input 'course' from component CourseCard must be specified.` A default would hide the mistake: the component would render with a meaningless value, such as a blank card, and the bug would surface at runtime, if anyone noticed. Required inputs also need no `!` assertion and are typed as the real type rather than `T | undefined`.

```typescript
course = input.required<Course>();   // must be provided
featured = input(false);             // optional, defaults to false
```

---

**Q4:** Why should an output be named for what happened, such as `enrollRequested`, rather than for what the parent should do next?

**A:** An output reports an **event**; deciding what it means is the parent's job. A command-style name like `addToEnrolled` implies the child knows what the parent will do, which couples the child to one parent and contradicts the point of emitting an event. An event name stays true on any page, however the parent handles it.

Discussion point: avoid an `on` prefix on the output itself, since the binding would read `(onEnroll)`. Keep `on…` for the parent's handler method, if anywhere.

---

**Q5:** `model()` lets a child write a value its parent owns. What is a model actually made of, and when is that exception to one-way flow justified?

**A:** A **model input** is an input plus a matching output named `<name>Change`. Two-way binding with `[(seats)]="seatCount"` is shorthand for `[seats]="seatCount()"` plus `(seatsChange)="seatCount.set($event)"`, the same mechanism as `[(ngModel)]`. The child's `set()`/`update()` emits the change, and the parent's signal receives it. It's justified for components whose **whole purpose is editing one value**: a seat picker, a toggle, a rating. Everything else should use `input()` and `output()`, so the parent stays in control.

```typescript
export class SeatPicker {
  seats = model(1);
}
```

```html
<app-seat-picker [(seats)]="seatCount" />
```

Discussion point: the binding names the signal without parentheses, because Angular needs the signal itself to write to. `[(seats)]="seatCount()"` fails with `NG5002: Unsupported expression in a two-way binding`.

---

**Q6:** An input signal is read-only, yet a child can still change its parent's data through it. How, and why is that a problem even when part of the screen updates?

**A:** The input signal can't be set, but the **object** it holds is the parent's own object, passed **by reference**. So `this.course().seatsLeft = 0` changes the parent's data. The parent's signal still holds the same array of the same objects, so it concludes nothing changed. Every `computed()` derived from it keeps its old value, including the child's own `isFull`, and the owner's logic never runs. The screen ends up **half-updated**: a template refreshed by the click shows the new number while derived values beside it stay stale. Ownership also blurs, since any child might be the one changing the data.

```typescript
// Wrong: the child mutates
this.course().seatsLeft -= this.seats();

// Right: the child requests, the owner updates with new objects
this.enrollRequested.emit({ courseId: this.course().id, seats: this.seats() });
```

---

## 002 - Services and Shared State

**Q1:** What's the sign that a piece of data should move out of components and into a service?

**A:** Components start **forwarding data they never use**. With inputs and outputs only, shared data has to live in the nearest common ancestor; every component between it and the components that use it re-emits events going up and passes inputs going down. That's sometimes called **prop drilling**. Each new piece of shared state adds more of it, and moving a component means rewiring the chain. It shows the data doesn't belong to any one component.

---

**Q2:** How do we decide whether a piece of code belongs in a component or in a service?

**A:** **Separation of concerns:** a component's job is the screen, meaning rendering, handling user events and local UI state such as an open panel. State that several components share, business rules, and logic used in more than one place belong in a **service**. The practical test: **would this code still make sense if the UI were completely redesigned?** The list of enrolled courses would; which accordion panel is open wouldn't.

---

**Q3:** Why does a service keep its writable signal private and expose a read-only view and methods instead?

**A:** It's **encapsulation**. With the signal `private`, no component can set it to an arbitrary value. Components read through a **read-only view** (`asReadonly()`, or a `computed()`), and every change goes through a **method that states intent**, which is also the one place to enforce rules, such as refusing a duplicate enrollment. Understanding every way the state can change means reading one class. Expose the writable signal and any component could change it, in any way.

```typescript
@Service()
export class Enrollments {
  private enrolled = signal<Course[]>([]);
  readonly courses = this.enrolled.asReadonly();

  enroll(course: Course) {
    if (!this.isEnrolled(course.id)) {
      this.enrolled.update((courses) => [...courses, course]);
    }
  }
}
```

Discussion point: the compiler enforces both halves: `courses.set()` doesn't exist on a read-only `Signal`, and `enrolled` is private.

---

**Q4:** Why does sharing state through a service depend on the service being a singleton?

**A:** Components share state only because they hold **the same object**. A `@Service()` class has one app-wide instance, so every component that calls `inject(Enrollments)` reads and writes the same signal, and a change made by one appears in every template that reads it. If each component got its own instance, each would have its own signal, and they'd disagree, which is exactly what a component-level provider does. The singleton also lives as long as the app, so the state survives components being created and destroyed.

---

## 003 - The Injector Hierarchy

**Q1:** When a component calls `inject()`, how does Angular decide which instance of a service it receives?

**A:** Injectors form a **hierarchy** that follows the component tree, with the **root injector** at the top. A component with a `providers` array has its own injector. `inject()` searches the component's own providers first, then each ancestor's in turn, then the root injector, where `@Service()` classes and `app.config.ts` providers live. The **first match wins**. If nothing matches, it throws `NG0201: No provider found for …`.

```
root injector      Enrollments
└── CourseSearch   providers: [SearchState]
    └── SearchBox  inject(SearchState) → CourseSearch's instance
```

---

**Q2:** When is providing a service at the component level the right choice instead of using the app-wide instance?

**A:** When state belongs to **one part of the screen** and each instance of that part should have its own: two search panels with independent terms, a multi-step form's progress, the selection in one table. A component-level provider creates an instance **per component instance**, shares it with that component's **descendants**, and **destroys it with the component**, so the state starts fresh next time. A root singleton would leak the state between instances and keep it alive after the component is gone.

---

**Q3:** Adding a service to a component's `providers` "to make sure it's available" builds and runs without errors. What goes wrong?

**A:** `providers` doesn't make a service available; a `@Service()` class already is. It **creates a new instance** for that component. The component then reads and writes its own private copy while the rest of the app uses the root instance, so shared state is silently split: enrolling updates one copy, and the summary reading the other never changes. There's no error, only components that disagree.

Discussion point: the rule is to list a service in `providers` only when a separate instance is wanted. Services never go in `imports` either; that fails with `NG2012: Component imports must be standalone components, directives, pipes, or must be NgModules`.

---

**Q4:** What mistake does `@Service({ autoProvided: false })` turn into an error, and why is that useful?

**A:** A per-component service declared as a plain `@Service()` is also available from the root. A component that **forgot its `providers` entry** would quietly receive one app-wide instance, shared with every other such component, which is a hard bug to spot. With `autoProvided: false`, the service isn't registered in the root injector at all; it exists only where a component provides it, so injecting it anywhere else fails with `NG0201`. The quiet bug becomes a loud error, and the decorator documents the intent.

---

**Q5:** Why does a configuration object need an injection token to be injected, and what does a token offer over simply exporting a constant?

**A:** DI looks dependencies up by a **key**. For a service, the class is the key. A plain object, number or string has no class, and a TypeScript **interface can't be a key** because interfaces disappear at compile time. An **`InjectionToken<T>`** is that key, and its type parameter types what `inject()` returns. Unlike a constant, a token is **resolved through the injector hierarchy**, so a provider can replace its value for a build, a test, or one part of the tree without the injecting code changing.

```typescript
export const CATALOG_CONFIG = new InjectionToken<CatalogConfig>('catalog config');

// app.config.ts
{ provide: CATALOG_CONFIG, useValue: { term: 'Spring 2027', maxSeatsPerEnrollment: 4 } }

// any class
private config = inject(CATALOG_CONFIG);
```

Discussion point: a token can carry a default with `factory`, used when no provider supplies a value. Always import the token from one file, since two `new InjectionToken()` calls are two different keys.
