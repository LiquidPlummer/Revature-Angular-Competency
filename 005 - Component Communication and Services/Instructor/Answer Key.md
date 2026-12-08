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

## 002 - Content Projection

**Q1:** What does content projection let a component do that building all its markup in its own template can't?

**A:** It lets the component supply the **frame** while the parent supplies what goes inside. The child marks slots with `<ng-content>`, and whatever the parent writes between the child's tags renders there. A component that builds its own markup always shows the same structure; a projecting component can wrap different content in every use.

```html
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
</div>
```

Discussion point: `select` creates named slots by CSS selector. Content matching no `select` goes to the unnamed slot, and if there isn't one, it's discarded silently.

---

**Q2:** Why is content projected into a component styled by the parent that wrote it, rather than by the component that displays it?

**A:** View encapsulation scopes elements by the component whose template **created** them. Projected markup is written in the parent's template, so it carries the parent's encapsulation attribute and matches the parent's style rules, even though it renders inside the child. The child's stylesheet can style its own frame elements but not the projected content.

---

**Q3:** How do we decide whether a component should receive a value through an input or accept projected content?

**A:** By **who decides the layout**. If the component always renders the same structure and only the values change (a course card that always shows a title, an instructor and a start date), it takes **inputs** and builds the markup itself. If it's a container and each use needs different *elements* inside it (a card frame, a modal, a page section with a standard header), it **projects content** and lets the parent decide.

Discussion point: a quick test is whether two uses of the component would need different elements inside it, not just different values. Wrapper components like cards, panels and dialogs are the classic case for projection.

---

## 003 - Services and Shared State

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
