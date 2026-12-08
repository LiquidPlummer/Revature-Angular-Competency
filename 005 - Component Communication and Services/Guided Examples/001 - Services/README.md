# Component Communication and Services

This project is a course catalog page: a list of course cards with a seat picker and an **Enroll** button, a summary of what we've enrolled in, and two side-by-side search panels. Through it we'll explore how components talk to each other with `input()`, `output()` and `model()`, how a frame component accepts markup from its parent with `<ng-content>`, how a service holds state that distant components share, and how a component-level provider gives each component its own copy of a service.

---

## Running the Project

| Tool | Version |
|---|---|
| Angular CLI | 22.3 |
| Angular | 22.3 |
| Node.js | 22.22.3 or later 22.x, 24.15 or later 24.x, or 26+ |
| npm | Installed with Node.js |
| TypeScript | 6.0 (installed with the project) |

*Versions this project was built and tested with. Supported Node.js versions for each Angular release are listed at `angular.dev/reference/versions`.*

From this folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open `http://localhost:4200`. We should see a "Course Catalog" heading, an **Enrolled: 0 seats** box, five course cards, and two search panels at the bottom. Keep the browser's dev tools (**F12**) open as we go.

The component tree looks like this:

```
App
├── Enrolled                 shows what we've enrolled in
│   └── Card                 a bordered frame
├── CourseList               owns the catalog
│   └── CourseCard (×5)      one course, with a seat picker and Enroll button
│       └── SeatPicker
├── SearchPane               a search panel
│   └── Card
│       └── SearchBox
└── SearchPane               a second search panel
    └── Card
        └── SearchBox
```

*The app's components. The code is in `src/app/features/`, except `Card`, which is in `src/app/shared/`.*

---

## Overview

Components talk to each other in a few deliberate ways. **Data flows down and events flow up**: a parent passes values to a child through `input()`, and the child reports what happened through `output()`, so every piece of data has one owner, and only that owner changes it. `model()` is the narrow exception, an input the child may also write, for components whose job is editing one value. A parent can also hand a child **markup** instead of values: a frame component marks slots with `<ng-content>`, and the parent decides what fills them. When components far apart in the tree need the same data, passing it through every layer in between becomes a burden, and the data moves into a **service** that holds it in signals, exposes it read-only, and changes it only through its own methods. Sharing works because a `@Service()` class has exactly one instance, and that's also what's easy to break: a component that lists a service in its `providers` gets its own copy, which is a bug when the data was meant to be shared and exactly the right tool when it wasn't.

---

## Data Down: `input()`

`CourseList` owns the catalog, holding it in a signal, and renders one card per course:

```html
@for (course of courses(); track course.id) {
  <app-course-card [course]="course" (enrollRequested)="enroll($event)" />
}
```

*Part of `features/courses/course-list/course-list.html`. Each card receives its course through an input.*

On the card's side, `course` is declared with `input()`:

```typescript
export class CourseCard {
  course = input.required<Course>();
  enrollRequested = output<EnrollRequest>();

  protected seats = signal(1);
  protected isFull = computed(() => this.course().seatsLeft === 0);
  protected maxSeats = computed(() =>
    Math.min(this.course().seatsLeft, MAX_SEATS_PER_ENROLLMENT),
  );
  // …
}
```

*Part of `features/courses/course-card/course-card.ts`.*

This is the first half of Angular's communication pattern: **data flows down, events flow up**. A parent passes data to a child through an **input**, and the child reports back through an **output**. The child never changes the parent's data itself, so every piece of data has exactly one owner: here, `CourseList` owns the catalog.

- **`input.required<Course>()`** declares an input the card can't work without. The parent sets it with property binding, `[course]="course"`.
- An input is a **signal**, read by calling it: `course().title` in the template, `this.course()` in the class.
- It's **read-only**. Only the parent sets it; the card has no way to call `set()` on it.
- Because it's a signal, `computed()` can derive from it. `isFull` and `maxSeats` follow whatever course the parent passes, including an updated one.

**Show it working:** Testing Angular Apps has no seats, so its `isFull` is true and the card shows **Full** instead of the picker.

**Optional experiment:** in `course-list.html`, delete `[course]="course"` from the `<app-course-card>` tag and save. The build fails with `NG8008: Required input 'course' from component CourseCard must be specified.` A required input turns a blank card at runtime into an error at build time. Put the binding back.

---

## Two Ways: `model()`

Each card has a seat picker. Its whole job is editing one number, which makes it a fit for a **model input**:

```typescript
export class SeatPicker {
  seats = model(1);
  max = input.required<number>();

  protected increase() {
    this.seats.update((seats) => seats + 1);
  }
  // …
}
```

*Part of `features/courses/seat-picker/seat-picker.ts`. `seats` is a model; `max` is an ordinary input.*

The card binds its own `seats` signal to it two ways:

```html
<app-seat-picker [(seats)]="seats" [max]="maxSeats()" />
<button (click)="requestEnroll()">Enroll in {{ seats() }}</button>
```

*Part of `course-card.html`. The picker reads and writes the card's `seats`; the button reads it.*

A model is an input the child can also write. `model()` creates an input named `seats` and an output named `seatsChange`, and `[(seats)]="seats"` is shorthand for `[seats]="seats()"` plus `(seatsChange)="seats.set($event)"`, the same `[(…)]` syntax as `[(ngModel)]`. It names the signal without parentheses because Angular needs the signal itself to write to.

**Show it working:** on TypeScript Deep Dive, click **+** three times. The picker shows 4, and the card's own button, which reads the card's signal, says **Enroll in 4**. The **+** button then disables, because `maxSeats` is 4. On Angular Foundations, with 3 seats left, the picker stops at 3.

`model()` is a narrow exception to one-way flow, meant for components whose purpose is editing a single value. Everything else uses an input and an output.

---

## Events Up: `output()`

The card doesn't enroll anyone. It announces that the user asked to:

```typescript
enrollRequested = output<EnrollRequest>();

protected requestEnroll() {
  this.enrollRequested.emit({ course: this.course(), seats: this.seats() });
  this.seats.set(1);
}
```

*Part of `course-card.ts`. The output carries the course and the seat count.*

The parent binds the output with `(enrollRequested)="enroll($event)"`, where `$event` is the object passed to `emit()`, and decides what enrolling means:

```typescript
protected enroll(request: EnrollRequest) {
  this.courses.update((courses) =>
    courses.map((c) =>
      c.id === request.course.id ? { ...c, seatsLeft: c.seatsLeft - request.seats } : c,
    ),
  );
  this.enrollments.enroll(request.course, request.seats);
}
```

*Part of `course-list.ts`. The owner updates its catalog with a new array and a new object, then records the enrollment.*

The output is named for what happened, `enrollRequested`, not for what the parent should do. The card knows nothing about catalogs or enrollment records, so it could sit on any page that handles the event differently.

**Show it working:** on TypeScript Deep Dive, pick 4 seats and click **Enroll in 4**. The card shows **Seats left: 8** and its picker resets to 1. Click **Enroll in 1** on State Management Patterns: it turns **Full**, and the line above the cards changes to "3 of 5 courses have seats left."

> **In older code:** inputs are declared with `@Input()`, as in `@Input() course!: Course;`, and outputs with `@Output()` and an `EventEmitter`, as in `@Output() enrollRequested = new EventEmitter<EnrollRequest>();`. They're plain properties rather than signals, but the parent binds them with the same `[course]` and `(enrollRequested)` syntax.

### Why the Card Doesn't Change the Course Itself

The card holds a reference to the very course object in `CourseList`'s array, so it *could* just subtract the seats itself.

**Optional experiment:** in `course-card.ts`, replace the `emit(…)` line in `requestEnroll()` with:

```typescript
this.course().seatsLeft -= this.seats();
```

*A child mutating its parent's object. Don't do this outside the experiment.*

Save, then click **Enroll in 1** on State Management Patterns. The card says **Seats left: 0**, but it still shows the picker and the Enroll button instead of **Full**, the line above the cards still says "4 of 5", and the Enrolled box hasn't moved. The object changed, but `CourseList`'s signal still holds the same array, so neither the card's `isFull` nor the list's `openCount` was told, and the owner never ran its own logic. Emitting an event and letting the owner update with new objects keeps all of them in step. Undo the change.

---

## Shared State in a Service

The **Enrolled** box at the top is the `Enrolled` component. It's nowhere near the cards in the tree, yet it updates the moment we enroll.

With inputs and outputs alone, the enrolled list would have to live in `App`, the nearest common ancestor. The card's event would be re-emitted by `CourseList` up to `App`, and `App` would pass the list down to `Enrolled`. In a deeper tree, every component in between would forward data it never uses. That forwarding is the sign that the data doesn't belong to any one component, so it lives in a service:

```typescript
@Service()
export class Enrollments {
  private enrolled = signal<Enrollment[]>([]);

  readonly all = this.enrolled.asReadonly();
  readonly seatCount = computed(() =>
    this.enrolled().reduce((total, enrollment) => total + enrollment.seats, 0),
  );

  enroll(course: Course, seats: number) {
    // adds a new enrollment, or adds seats to an existing one
  }
}
```

*Part of `features/enrollments/enrollments.ts`.*

`CourseList` calls `enroll()`, and `Enrolled` reads the state:

```typescript
export class Enrolled {
  protected enrollments = inject(Enrollments);
}
```

```html
<h2 card-title>Enrolled: {{ enrollments.seatCount() }} seats</h2>
<ul>
  @for (enrollment of enrollments.all(); track enrollment.courseId) {
    <li>{{ enrollment.title }}: {{ enrollment.seats }}</li>
  } @empty {
    <li>No enrollments yet.</li>
  }
</ul>
```

*Part of `features/enrollments/enrolled/enrolled.html`. The summary reads the service's signals, so it updates whenever they change. The `<app-card>` around it, and the `card-title` attribute, come up shortly.*

The service follows a deliberate shape:

- The writable signal is **private**, so only the service can change it.
- Components get **read-only views**: `asReadonly()` gives a signal with no `set()` or `update()`, and `seatCount` is a `computed()`.
- Every change goes through a **method that states intent**, `enroll()` or `clear()`, which is also where rules live, such as adding seats to an existing enrollment instead of duplicating it.

The service is also where a component's job ends. `CourseList` decides what happens on screen; the record of enrollments would survive a complete redesign of the page, so it belongs in a service.

**Show it working:** enroll in a course or two and watch the Enrolled box list each course and total the seats. Enroll in TypeScript Deep Dive twice and its line grows instead of repeating.

**Optional experiment:** in `enrolled.ts`, add a method that calls `this.enrollments.all.set([])`. The build fails with `TS2339: Property 'set' does not exist on type 'Signal<Enrollment[]>'`. Try `this.enrollments.enrolled.set([])` instead: `TS2341: Property 'enrolled' is private`. The only way to change enrollments is the service's own methods. Remove the method.

---

## One Instance: Why Sharing Works

`CourseList` and `Enrolled` each call `inject(Enrollments)` and get **the same object**. `@Service()` gives the whole application one instance, a **singleton**, created the first time something asks for it, so both components read and write the same signal.

That single instance is exactly what's easy to break by accident.

**Optional experiment:** in `course-list.ts`, add `providers: [Enrollments],` to the `@Component` decorator and save. Everything builds and runs. Enroll in a course: the card updates, but the Enrolled box stays at 0. Listing a service in a component's `providers` *creates a new instance* for that component, so `CourseList` is now writing to its own private `Enrollments` while the summary reads the app-wide one. Nothing errors; the two simply disagree. Remove the line.

The rule: a `@Service()` class is already available everywhere. List it in `providers` only when we *want* a separate instance, which is the next section.

---

## A Frame Component: `<ng-content>`

The Enrolled box and both search panels share the same bordered frame, but nothing else: one holds a heading, a list and a button, the others a search box and results. The frame is one component, `Card`, and it supplies only the frame. Whoever uses it supplies what goes inside:

```html
<div class="card">
  <header><ng-content select="[card-title]" /></header>
  <div class="card-body"><ng-content /></div>
  <footer><ng-content select="[card-actions]" /></footer>
</div>
```

*`src/app/shared/card/card.html`. Each `<ng-content>` marks a slot; `select` names which content goes where.*

That's **content projection**. Inputs pass values down and outputs pass events up; projection passes **markup**. `Enrolled` fills the slots by writing markup between the `<app-card>` tags:

```html
<app-card>
  <h2 card-title>Enrolled: {{ enrollments.seatCount() }} seats</h2>
  <ul>
    <!-- the enrollment list -->
  </ul>
  <button card-actions (click)="enrollments.clear()" [disabled]="enrollments.all().length === 0">
    Clear all
  </button>
</app-card>
```

*`features/enrollments/enrolled/enrolled.html`, shortened. The `card-title` and `card-actions` attributes route elements to the matching slots; the list matches no `select`, so it goes to the unnamed slot.*

The `card-title` and `card-actions` attributes carry no value and no data. They're markers that `select`, a CSS selector, matches. Content matching no `select` lands in the unnamed `<ng-content />`; if there weren't one, it would be dropped.

**Show it working:** in the Elements panel, expand `<app-enrolled>` and its `<app-card>`. The `<h2>` sits inside the card's `<header>`, the list inside `card-body`, and the button inside `<footer>`. Each `SearchPane` uses the same `Card` with completely different contents.

### Projected Content Belongs to the Parent

Look at the bindings inside the projected markup: `enrollments.seatCount()` and `enrollments.clear()`. Those are members of `Enrolled`, not of `Card`. Projected content belongs to the component that **wrote** it. `Card` never sees the enrollments; it only decides where the heading, list and button appear. That's what lets one `Card` frame anything.

Styles follow the same rule. `card.css` colors headings navy:

```css
h2 {
  color: navy;
}
```

*Part of `src/app/shared/card/card.css`.*

But the Enrolled heading isn't navy. **Show it working:** in the Elements panel, compare the projected `<h2>` with the card's own `<div class="card">`. The `<h2>` carries the same `_ngcontent-…` attribute as the rest of `Enrolled`'s template; the `<div>` carries a different one, `Card`'s. View encapsulation scopes styles by the component that wrote the markup, so `enrolled.css` styles the heading and `card.css` can't reach it.

**Try it:** enroll in a course, then click **Clear all**. The button lives inside `Card`'s footer, but the click calls `Enrolled`'s `enrollments.clear()`, and the list empties.

### Input or Projection?

`CourseCard` and `Card` show the two ways to fill a component. `CourseCard` takes the course as an **input** and builds its own markup, because every course is shown the same way and only the values differ. `Card` **projects content**, because each use needs different elements inside it. The question is who decides the layout: the child (use inputs) or the parent (use projection).

---

## The Injector Hierarchy: One Copy per Component

The two search panels at the bottom each keep their own search term. They use the component-level provider from the Components and Dependency Injection unit: each `SearchPane` provides its own `SearchState`.

```typescript
@Component({
  imports: [Card, SearchBox],
  providers: [SearchState],
  selector: 'app-search-pane',
  // …
})
export class SearchPane {
  protected search = inject(SearchState);
  // …
}
```

*Part of `features/search/search-pane/search-pane.ts`. The `providers` entry gives each panel its own `SearchState`.*

The panel's child, `SearchBox`, injects `SearchState` too, and gets its parent's copy:

```html
<input
  [ngModel]="search.term()"
  (ngModelChange)="search.setTerm($event)"
  placeholder="Search course titles"
/>
```

*Part of `features/search/search-box/search-box.html`. The box writes the term; the panel reads it to filter.*

Injectors form a **hierarchy** that follows the component tree. A component with a `providers` array gets its own injector, and `inject()` searches upward: the component's own providers, then each ancestor's, then the root injector, where `@Service()` classes live. The first match wins. So:

- Each `SearchPane` creates a `SearchState` when it's created, and it's destroyed with the panel.
- Each `SearchBox` finds the nearest `SearchState` above it, its own panel's.
- Both panels still share the root `Enrollments`, because neither provides one.

Each `SearchState` gives itself a random number when it's created, and both the panel and its box display it, so we can see which instance each is using.

**Show it working:** the two panels show different instance numbers, and within each panel, the panel and its box show the same number. Type `angular` into the left box: the left panel lists Angular Foundations and Testing Angular Apps. The right panel is untouched.

**Optional experiment:** delete the `providers: [SearchState],` line from `search-pane.ts` and save. Now every panel and box shows the same instance number, and typing in one search box fills both: with no provider in the panel, `inject()` searched up to the root and found the single app-wide `SearchState`. Put the line back.

---

## Key Takeaways

- Data flows down through inputs and events flow up through outputs, so each piece of data has one owner.
- `input()` is a read-only signal the parent sets with `[name]`; `input.required()` makes it mandatory at build time. `output()` emits events the parent handles with `(name)` and `$event`.
- `model()` is an input the child can also write, bound with `[(name)]="someSignal"`, for components that edit one value.
- `<ng-content>` lets a frame component accept markup from its parent, with `select` for named slots. Projected content keeps the parent's bindings and styles. Use inputs when the child decides the layout, projection when the parent does.
- A child should never mutate an object it received: the owner's signals don't notice. Emit an event and let the owner update with new objects.
- State that distant components share belongs in a `@Service()`, held in a private signal, exposed read-only, and changed through methods. Its single app-wide instance is what makes sharing work.
- A component's `providers` entry creates a separate instance for that component and its descendants, which is useful on purpose and a quiet bug by accident.
