# Inputs, Outputs and Models

A component's template can read only its own class. That isolation is what makes components reusable, and it raises an obvious question: how does a parent hand a course to a child card, and how does the card tell the parent that someone clicked **Enroll**?

Angular's answer is a single, consistent pattern: **data flows down, events flow up.**

---

## Unidirectional Data Flow

A parent passes data *down* to a child through an **input**. A child tells its parent that something happened through an **output**. The child never reaches upward to change the parent's data directly.

```
        CourseList  (owns the catalog)
             │
      data   │   ▲   event
      down   ▼   │   up
             │
        CourseCard  (displays one course, reports clicks)
```

*The two directions of component communication: inputs carry data down, outputs carry events up.*

The constraint pays for itself. In any component tree, we can ask "who owns this data?" and get one answer: the component that declares it. When a value is wrong, the search is bounded, because only its owner can have changed it. Without the rule, any component holding a reference could modify the data, and tracking down an unexpected value would mean searching the whole tree.

There's a second benefit. A child that only receives data and emits events knows nothing about its parent, so it can be dropped into any parent that supplies the right inputs. That's what makes a component reusable rather than merely extracted.

---

## `input()`: Receiving Data

An **input** is a value the parent is allowed to set. We declare one with `input()`:

```typescript
import { Component, input } from '@angular/core';
import { Course } from '../course';

@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.html',
})
export class CourseCard {
  course = input.required<Course>();
  showTuition = input(true);
}
```

*A child with two inputs: a required course, and an optional flag that defaults to `true`.*

An input is a **signal**, so the child reads it by calling it, in the class and in the template alike:

```html
<h3>{{ course().title }}</h3>
@if (showTuition()) {
  <p>{{ course().tuition | currency }}</p>
}
```

*Reading two signal inputs in the card's template.*

The parent sets inputs with property binding, the same square brackets used for an element's properties:

```html
@for (course of courses(); track course.id) {
  <app-course-card [course]="course" [showTuition]="false" />
}
```

*The parent passing each course into its own card. The brackets make each value an expression.*

Without brackets, `showTuition="false"` would pass the *string* `"false"`. Angular checks input types at build time, so that mistake fails with `TS2322: Type 'string' is not assignable to type 'boolean'` instead of quietly passing a truthy string.

### Required Inputs

`input.required<Course>()` declares an input the component can't work without. If a parent leaves it out, the build fails:

```
NG8008: Required input 'course' from component CourseCard must be specified.
```

*The build error when a parent omits a required input.*

An optional input takes a default value instead, as `input(true)` does, and its type comes from that default. Use `required` for anything the component genuinely needs; it turns a blank card at runtime into an error at build time.

### Inputs Are Read-Only, and They Compose

An input signal has no `set()` or `update()`. Only the parent sets it, and trying from inside the child is a build error (`Property 'set' does not exist on type 'InputSignal<Course>'`). The compiler enforces the "data flows down" rule.

Because inputs are signals, the child can derive values from them with `computed()`, and those values follow whatever the parent passes next:

```typescript
export class CourseCard {
  course = input.required<Course>();
  isFull = computed(() => this.course().seatsLeft === 0);
}
```

*A derived value that stays correct as the parent passes a different or updated course.*

---

## `output()`: Notifying the Parent

An **output** is a channel the child uses to announce that something happened. We declare one with `output()`, typed to what it carries, and call `emit()`:

```typescript
import { Component, input, output } from '@angular/core';

export class CourseCard {
  course = input.required<Course>();
  enrollRequested = output<Course>();

  protected requestEnroll() {
    this.enrollRequested.emit(this.course());
  }
}
```

*An output that carries a `Course`, emitted when the card's button is clicked.*

```html
<button (click)="requestEnroll()">Enroll</button>
```

*The card handles the DOM click and translates it into an application event.*

The parent listens with event binding, the same parentheses used for a DOM event. `$event` holds whatever the child passed to `emit()`:

```html
<app-course-card [course]="course" (enrollRequested)="enroll($event)" />
```

```typescript
protected enroll(course: Course) {
  this.enrolledIds.update((ids) => [...ids, course.id]);
}
```

*The parent binding to the output and handling it. The parent owns the enrolled list and is the only one that changes it.*

Notice the shape. The child detected an interaction and announced it. The parent decided what it means. The card has no idea an enrolled list exists, which is why it could appear on a page with a completely different idea of what enrolling does.

Two conventions keep outputs readable:

- **Name an output for what happened**, not for what should happen next: `enrollRequested`, `deleted`, `selected`. A command like `addToEnrolled` implies the child knows what the parent will do.
- **Don't prefix it with `on`.** The binding would read `(onEnroll)`. Keep the `on` for the parent's handler method, if anywhere.

An output that carries no data is declared as `output<void>()` and emitted with `emit()`. Despite the name, outputs aren't signals: an event is a moment, not a value that can be read later.

---

## `model()`: Two-Way Binding Between Parent and Child

Sometimes a child exists to edit one value that the parent owns: a seat-count picker, a toggle, a rating. A **model input** is an input the child can also write, and it supports two-way binding:

```typescript
import { Component, model } from '@angular/core';

@Component({
  selector: 'app-seat-picker',
  template: `
    <button (click)="seats.update((n) => n - 1)" [disabled]="seats() === 1">-</button>
    <span>{{ seats() }}</span>
    <button (click)="seats.update((n) => n + 1)">+</button>
  `,
})
export class SeatPicker {
  seats = model(1);
}
```

*A child that both reads and writes its `seats` model.*

```typescript
export class EnrollForm {
  protected seatCount = signal(2);
}
```

```html
<app-seat-picker [(seats)]="seatCount" />
<p>Reserving {{ seatCount() }} seats</p>
```

*The parent binding its own signal two ways. Clicking + in the picker updates `seatCount`, and setting `seatCount` updates the picker.*

This is the same `[(…)]` syntax as `[(ngModel)]` from the Signals and Data Binding unit, now on our own component, and it works the same way. `model()` creates an input named `seats` plus an output named `seatsChange`, and the two-way binding is shorthand for `[seats]="seatCount()"` and `(seatsChange)="seatCount.set($event)"`. That's also why the binding names the signal without parentheses: Angular needs the signal itself to write to. Binding `seatCount()` instead fails with `NG5002: Unsupported expression in a two-way binding`.

`model()` is a deliberate, narrow exception to one-way flow. Use it for components whose whole purpose is editing a single value. Anything else should use `input()` plus `output()`, so the parent stays in control of its data.

---

## Why a Child Shouldn't Mutate a Parent's Object

An input signal is read-only, but the *object* it holds isn't. When a parent passes a course, the child receives a **reference to the same object**, not a copy, so this compiles and runs:

```typescript
export class CourseCard {
  course = input.required<Course>();

  protected takeLastSeat() {
    this.course().seatsLeft = 0;      // don't do this
  }
}
```

*A child mutating an object it received from its parent.*

The parent's list really changes, and a template that displays `seatsLeft` may even show the new value after the click. Something is still broken:

- **The owner isn't notified.** The parent holds its catalog in a signal, and the signal still holds the same array of the same objects, so it concludes nothing changed. A `computed()` counting full courses keeps its old answer, and so does the card's own `isFull`. The screen ends up half-updated.
- **Ownership becomes ambiguous.** The parent declared the catalog, so a reader assumes the parent controls it. Now any card might be changing it, and finding out which means reading all of them.
- **The child becomes harder to reuse.** It now assumes the object is safe to modify, which its signature never said.

### The Correct Shape

Emit an event, and let the owner make the change with new objects:

```typescript
// Child
seatTaken = output<number>();

protected takeSeat() {
  this.seatTaken.emit(this.course().id);
}
```

```typescript
// Parent
protected takeSeat(id: number) {
  this.courses.update((courses) =>
    courses.map((c) => (c.id === id ? { ...c, seatsLeft: c.seatsLeft - 1 } : c)),
  );
}
```

*The child requests a change; the parent, which owns the data, makes it with a new array and a new object.*

It's more code, and it's worth it. The change happens in one place, that place is the data's owner, and the new array tells every signal and `computed()` that something changed.

The rule is about *writing*. Children read their inputs constantly; that's what inputs are for.

> **In older code:** inputs are declared with the `@Input()` decorator, as in `@Input() course!: Course;`, and outputs with `@Output()` and an `EventEmitter`, as in `@Output() enrollRequested = new EventEmitter<Course>();`. They're plain properties rather than signals, so they're read without parentheses, but the parent binds to them with the same `[course]` and `(enrollRequested)` syntax.

---

## Key Takeaways

- Data flows down through inputs and events flow up through outputs, so every piece of data has one owner.
- `input()` declares a value the parent sets with `[name]` binding. It's a read-only signal, read by calling it. `input.required()` makes omitting it a build error.
- `output()` declares an event the child emits with `emit()`. The parent binds it with `(name)` and receives the payload as `$event`. Name outputs for what happened.
- `model()` is an input the child can also write, bound two ways with `[(name)]="someSignal"`. Reserve it for components that edit a single value.
- A child receives a reference to the parent's object. Mutating it skips the owner's signals and blurs ownership; emit an event and let the owner update with new objects.
