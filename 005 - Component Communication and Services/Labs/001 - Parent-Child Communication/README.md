# Parent-Child Communication

In this lab we'll connect a parent component to its children in both directions. We'll cover `input()` and `input.required()` for passing data down, `output()` for sending events up, and `model()` for a value that a parent and child share two ways, all bound from the parent's template.

By the end, a course list passes each course into its own card, each card has a seat picker bound two ways to the card, and enrolling on a card tells the list, which updates its catalog and a running total.

## Prerequisites

| Software | Required Version |
|---|---|
| Node.js | ^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0 |
| Angular CLI | 22.3.x |
| TypeScript | >=6.0.0 <6.1.0 |
| RxJS | ^6.5.3 \|\| ^7.4.0 |

Check what's installed:

```bash
node --version
ng version
```

*Confirming the Node.js version and the Angular CLI version.*

If the Angular CLI isn't installed, or `ng version` reports an older major version, install the current one globally:

```bash
npm install -g @angular/cli
```

*Installing (or upgrading) the Angular CLI globally.*

### Getting the Project Running

From this lab's folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server.*

Open <http://localhost:4200>. Leave `ng serve` running while we work; it rebuilds and refreshes the browser every time we save a file.

## Where We're Starting From

The page shows a **Course Catalog** heading, a **Spring 2027** subheading, and four boxes that each say "A course goes here."

The project has two components:

- **`CourseList`** (`src/app/course-list/`), the parent. It holds four courses in a `courses` signal and renders one `<app-course-card />` per course with `@for`.
- **`CourseCard`** (`src/app/course-card/`), the child. It's empty: it has no idea which course it's supposed to show.

A `Course` interface in `src/app/course.ts` describes the data. The parent has everything and the child has nothing, and connecting them is the lab.

## Guided Walkthrough

### Step 1: Declare a Required Input

An **input** is a value a parent is allowed to set on a child. Each card needs a course, so in `src/app/course-card/course-card.ts`, update the imports and declare one:

```typescript
import { Component, input } from '@angular/core';
import { Course } from '../course';
```

```typescript
export class CourseCard {
  course = input.required<Course>();
}
```

*A required input holding a `Course`.*

Then show it in `course-card.html`, replacing the placeholder paragraph:

```html
<section>
  <h3>{{ course().title }}</h3>
  <p>Taught by {{ course().instructor }}</p>
  <p>Seats left: {{ course().seatsLeft }}</p>
</section>
```

*Reading the input. An input is a signal, so we call it: `course()`.*

Save. The build fails:

```
NG8008: Required input 'course' from component CourseCard must be specified.
```

*The parent's template uses `<app-course-card />` without giving it a course.*

That's `input.required()` doing its job. The card can't work without a course, and Angular refuses to build a page that would render it without one. An error at build time beats a blank card at runtime.

### Step 2: Pass Data Down from the Parent

The parent sets an input with property binding, the same square brackets we use for an element's properties. In `src/app/course-list/course-list.html`:

```html
@for (course of courses(); track course.id) {
  <app-course-card [course]="course" />
}
```

*Passing each course into its card.*

Save. The build succeeds, and the four cards show their titles, instructors and seat counts.

The two halves of `[course]="course"` mean different things. On the left, `course` is the card's input. On the right, it's the loop variable in the parent's template. They share a name here, but they don't have to.

Data now flows **down**: the parent owns the catalog, and each child receives the piece it needs. The card can read its input but never set it. Inside the card, `course` has no `set()` method at all.

### Step 3: Add an Optional Input

Not every input is required. Let's let the parent mark one card as featured. In `course-card.ts`, add a second input below `course`:

```typescript
featured = input(false);
```

*An optional input. Its default is `false`, and its type, `boolean`, comes from that default.*

At the top of the `<section>` in `course-card.html`:

```html
@if (featured()) {
  <p><strong>Featured</strong></p>
}
```

*Showing a label only when the parent says so.*

Save. Nothing changes yet, because every card uses the default. Now have the parent feature the first course, using the `$first` variable `@for` provides:

```html
<app-course-card [course]="course" [featured]="$first" />
```

*Setting the optional input from the parent.*

Save. Angular Foundations, the first card, now says **Featured**.

### Step 4: Derive a Value from an Input

Because an input is a signal, `computed()` can derive from it. In `course-card.ts`, add `computed` to the `@angular/core` import, then add:

```typescript
protected isFull = computed(() => this.course().seatsLeft === 0);
```

*A value that follows whatever course the parent passes.*

At the bottom of the `<section>` in `course-card.html`:

```html
@if (isFull()) {
  <p>Full</p>
}
```

*Flagging a full course.*

Save. Testing Angular Apps, with no seats left, shows **Full**. Later, when the parent updates a course, `isFull` will follow the new value on its own.

### Step 5: A Seat Picker with `model()`

Each card needs a way to choose how many seats to take. We'll build a small seat picker as a child of the card. Its whole job is editing one number that the card owns, which is exactly what a **model input** is for.

Generate it, in a second terminal from the lab's folder:

```bash
ng generate component seat-picker
```

*Generating the picker component in `src/app/seat-picker/`.*

In `src/app/seat-picker/seat-picker.ts`:

```typescript
import { Component, input, model } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-seat-picker',
  styleUrl: './seat-picker.css',
  templateUrl: './seat-picker.html',
})
export class SeatPicker {
  seats = model(1);
  max = input.required<number>();

  protected decrease() {
    this.seats.update((seats) => seats - 1);
  }

  protected increase() {
    this.seats.update((seats) => seats + 1);
  }
}
```

*A model the picker can read and write, and an ordinary input for the upper limit.*

And `seat-picker.html`:

```html
<button (click)="decrease()" [disabled]="seats() === 1">-</button>
{{ seats() }}
<button (click)="increase()" [disabled]="seats() === max()">+</button>
```

*Buttons that change the model, disabled at the limits.*

A **model** is an input the child can also write. Unlike `input()`, it has `set()` and `update()`, and each change is sent back to the parent.

Now use it in the card. In `course-card.ts`, add `signal` to the `@angular/core` import, import the picker, and add it to `imports`:

```typescript
import { SeatPicker } from '../seat-picker/seat-picker';
```

```typescript
imports: [SeatPicker],
```

Give the card its own signal for the seat count, below `isFull`:

```typescript
protected seats = signal(1);
```

*The card owns the seat count; the picker edits it.*

In `course-card.html`, turn the `@if (isFull())` block into an `@if`/`@else`, with the picker in the `@else`:

```html
@if (isFull()) {
  <p>Full</p>
} @else {
  <app-seat-picker [(seats)]="seats" [max]="course().seatsLeft" />
  <p>Requesting {{ seats() }}</p>
}
```

*Binding the card's `seats` signal two ways, and passing the course's seat count as the picker's limit.*

Save. Each open course shows a picker. Click **+** on TypeScript Deep Dive a few times: the picker's number and the card's "Requesting" line move together. On Angular Foundations, with 3 seats left, **+** disables at 3.

`[(seats)]="seats"` is the two-way binding syntax from `[(ngModel)]` in the Signals and Data Binding unit, now on our own component. `model()` created both an input named `seats` and an output named `seatsChange`, and the banana-in-a-box binds both: the card's value flows down, and the picker's changes flow back up into the card's signal. As with `ngModel`, we name the signal without parentheses, because Angular needs the signal itself to write to.

Each card has its own `seats` signal, so each card's picker is independent: changing one leaves the others alone.

### Step 6: Send an Event Up with `output()`

Now for **Enroll**. The card shouldn't change the catalog itself: the parent owns it. Instead, the card announces that the user asked to enroll, and the parent decides what that means. That's an **output**.

In `course-card.ts`, add `output` to the `@angular/core` import. Above the class, describe what the event carries:

```typescript
export interface EnrollRequest {
  courseId: number;
  seats: number;
}
```

*The payload: which course, and how many seats.*

Inside the class, below the inputs, declare the output, and add a method that emits it:

```typescript
enrollRequested = output<EnrollRequest>();
```

```typescript
protected requestEnroll() {
  this.enrollRequested.emit({ courseId: this.course().id, seats: this.seats() });
  this.seats.set(1);
}
```

*Emitting the request, then resetting the picker for next time.*

In `course-card.html`, replace the "Requesting" paragraph with a button:

```html
<button (click)="requestEnroll()">Enroll in {{ seats() }}</button>
```

*The card handles the DOM click and turns it into an application event.*

Save. The buttons appear, and clicking one resets that card's picker to 1, but nothing else happens yet: no one is listening.

The output is named for what *happened*, a request to enroll, not for what the parent should do about it. The card knows nothing about catalogs or totals.

### Step 7: Handle the Event in the Parent

The parent listens with event binding, the same parentheses we use for `(click)`. `$event` is whatever the card passed to `emit()`. In `course-list.html`:

```html
<app-course-card [course]="course" [featured]="$first" (enrollRequested)="enroll($event)" />
```

*Binding the card's output to a parent method.*

In `course-list.ts`, import the payload type alongside the card:

```typescript
import { CourseCard, EnrollRequest } from '../course-card/course-card';
```

Then add a running total and the handler to the class:

```typescript
protected seatsReserved = signal(0);

protected enroll(request: EnrollRequest) {
  this.courses.update((courses) =>
    courses.map((c) =>
      c.id === request.courseId ? { ...c, seatsLeft: c.seatsLeft - request.seats } : c,
    ),
  );
  this.seatsReserved.update((seats) => seats + request.seats);
}
```

*The owner of the catalog updates it with a new array and a new course object, and adds to the total.*

Finally, show the total under the `<h2>` in `course-list.html`:

```html
<p>Seats reserved: {{ seatsReserved() }}</p>
```

Save. On TypeScript Deep Dive, pick 3 seats and click **Enroll in 3**. Its seats left drops from 12 to 9, its picker resets to 1, and "Seats reserved" reads 3. On Angular Foundations, pick 3 and enroll: the card switches to **Full**, because the parent passed down an updated course and the card's `isFull` followed it.

That round trip is the whole pattern. The card emitted an event *up*; the parent, which owns the data, changed it with new objects; the new course flowed back *down* through the input. The parent never needed to know how the card's buttons work, and the card never touched the catalog.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: Join the Waitlist

A full course currently just says "Full". Give the card a second output, `waitlistRequested`, carrying the course's id, and show a **Join waitlist** button in place of "Full". In the parent, keep the ids of waitlisted courses in a signal and show how many courses we're waitlisted for under the seats total. Make sure joining the same course twice doesn't count twice.

### Exercise 2: A Search Box with `model()`

Generate a `course-search` component with a single `query = model('')`, rendering a text input that shows and updates it. (Its own template can use `[value]` and an `(input)` handler, or `[(ngModel)]` with `FormsModule`.)

Place it at the top of the course list, and bind it two ways to a `query` signal in `CourseList`. Then have the list show only courses whose titles contain the query, using a `computed()`. Typing in the search box should filter the cards as we type.

### Exercise 3: Break the Rule

Add a button to the card that mutates its input's object directly: `this.course().seatsLeft = 0`. Click it on TypeScript Deep Dive and look carefully at what changes and what doesn't. Does the card switch to **Full**? Does "Seats reserved" change? Explain in a comment why the parent's signal and the card's `isFull` didn't notice, and what the emit-and-update approach does differently. Then remove the button.
