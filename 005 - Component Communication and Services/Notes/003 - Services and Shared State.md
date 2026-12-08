# Services and Shared State

Inputs and outputs connect a parent to its children. They work well across one level, and they start to strain when two components far apart in the tree need the same data. A **service** that holds the data in signals solves that: every component that needs it injects the service and reads the same state.

---

## When Passing Data Through the Tree Becomes a Burden

Here's a catalog page. A course card has an **Enroll** button, and a badge in the header shows how many courses we're enrolled in:

```
App
├── Header
│   └── EnrolledBadge        needs the enrolled count
└── Catalog
    └── CourseList
        └── CourseCard       raises "enroll"
```

*Two components that share data, with no parent-child relationship between them.*

With inputs and outputs only, the data has to live in the closest common ancestor, which is `App`. Then:

- `CourseCard` emits `enrollRequested`. `CourseList` listens and re-emits it. `Catalog` listens and re-emits it again. `App` finally handles it.
- `App` passes the count to `Header` as an input, and `Header` passes it to `EnrolledBadge` as another input.

`CourseList`, `Catalog` and `Header` now declare inputs and outputs for data they never use, only to pass it along. Every new piece of shared state adds more of them, and moving a component means rewiring the chain around it. This forwarding is sometimes called **prop drilling**, and it's the sign that the data doesn't belong to any one component.

---

## Separation of Concerns

A component's job is the screen: rendering data and responding to interaction. Logic and state that don't depend on any particular screen belong in a service.

| Belongs in a component | Belongs in a service |
|---|---|
| What the template displays, and how | State that several components share |
| Event handlers that respond to the user | Business rules, such as whether a course can be enrolled in |
| Local UI state: an open panel, a selected tab | Talking to a server (from the HttpClient unit on) |
| Which child components to render | Logic used by more than one component |

*A rough division of responsibilities between components and services.*

A useful test: **would this code still make sense if the UI were completely redesigned?** The list of enrolled courses would. Which accordion panel is open wouldn't. The first belongs in a service, the second in a component.

Keeping the two apart also keeps each simpler. The component's code is about the screen, and the service's code can be read and tested without rendering anything.

---

## A Service That Holds Shared State

The Components and Dependency Injection unit's services were stateless: a logger, a price calculator. A service can also hold **state**, and holding it in signals means every template that reads it updates when it changes:

```typescript
import { Service, computed, signal } from '@angular/core';
import { Course } from './course';

@Service()
export class Enrollments {
  private enrolled = signal<Course[]>([]);

  readonly courses = this.enrolled.asReadonly();
  readonly count = computed(() => this.enrolled().length);

  enroll(course: Course) {
    if (!this.enrolled().some((c) => c.id === course.id)) {
      this.enrolled.update((courses) => [...courses, course]);
    }
  }

  drop(courseId: number) {
    this.enrolled.update((courses) => courses.filter((c) => c.id !== courseId));
  }
}
```

*A service holding the enrolled courses. The writable signal is private; components get read-only views and named methods.*

The card and the badge each inject it:

```typescript
export class CourseCard {
  course = input.required<Course>();
  private enrollments = inject(Enrollments);

  protected enroll() {
    this.enrollments.enroll(this.course());
  }
}
```

```typescript
export class EnrolledBadge {
  protected enrollments = inject(Enrollments);
}
```

```html
<span>Enrolled: {{ enrollments.count() }}</span>
```

*One component changes the shared state; another, elsewhere in the tree, displays it.*

Click **Enroll** on any card and the badge updates. `CourseList`, `Catalog` and `Header` no longer forward anything, and the card and badge know nothing about each other. Both talk to the service, and the signals carry the change to every template that reads them.

The card still receives its course as an input. Data that belongs to a parent-child pair stays an input; the service is for state that spans the tree.

### Exposed Read-Only

The shape of `Enrollments` is worth copying deliberately:

- The writable signal is **private**. Nothing outside the service can call `set()` or `update()` on it.
- Components read it through **read-only views**: `asReadonly()` returns a signal that reads the same value but has no `set()` or `update()`, and `count` is a `computed()`, which is read-only by nature.
- Every change goes through a **method that states intent**: `enroll()`, `drop()`. The method is also the one place to enforce rules, like refusing to enroll twice.

The payoff is the same as encapsulating any state. Every way the enrolled list can change is a method in one file. Expose the writable signal instead, and any component could set it to anything, and understanding how it changed would mean reading all of them.

The rule from inputs applies here too: update with new arrays and objects, never by mutating. A `push()` onto the list would leave the signal holding the same array, and nothing that reads it would hear about the change.

---

## `@Service()` Services Are App-Wide Singletons

The Components and Dependency Injection unit showed that `@Service()` gives the whole application **one instance**, created the first time something asks for it. For a stateless logger that was an efficiency. For a stateful service, it's the whole point: the card and the badge both call `inject(Enrollments)` and get *the same object*, so they see the same signal. Shared state works because there's exactly one of it.

That also defines its lifetime. A root singleton lives as long as the application does, so its state survives components being created and destroyed. If the badge sits inside an `@if` that removes it and later brings it back, the new badge still shows the same count. State that should be per-component, or that should reset when a component goes away, needs a different scope. That's the component-level provider from the Components and Dependency Injection unit: list the service in a component's `providers`, and each instance of that component gets its own copy, shared with its descendants and destroyed with it. Two search panels on one page, each with its own search term, are the classic case. Now that the service holds state, the trap from that unit matters too: listing `Enrollments` in a component's `providers` "to make it available" would give that component a private copy, and its enrollments would never reach the badge.

Signals in a service scale comfortably to most applications. Dedicated state-management libraries exist for apps with heavily interdependent state or requirements like undo and redo, and moving to one should be a response to real pain, not a starting point.

---

## Key Takeaways

- Passing data through components that don't use it, only to reach a distant one, is the sign that the data belongs in a service.
- Components own the screen. Shared state, business rules and logic used in several places belong in services. Ask whether the code would survive a UI redesign.
- A service can hold state in signals. Keep the writable signal private, expose it with `asReadonly()` or `computed()`, and change it only through named methods.
- A `@Service()` class is an app-wide singleton, so every component that injects it shares the same state, for as long as the app runs. State that belongs to one part of the screen gets a component-level provider instead.
