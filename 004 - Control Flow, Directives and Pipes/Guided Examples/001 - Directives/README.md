# Control Flow, Directives and Pipes

This project is a course catalog page: five courses, each with its start date, tuition, seats left and a button to take a seat. Through it we'll explore the built-in control flow blocks `@if`, `@for` and `@switch`, class and style bindings, built-in and custom pipes, and a custom attribute directive.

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

Open `http://localhost:4200`. We should see a "Course Catalog" heading, three buttons, and a list of five course cards. Keep the browser's dev tools (**F12**) open as we go.

The whole page is one component, `CourseList`, in `src/app/features/courses/course-list/`. Its class holds the catalog in a signal:

```typescript
const CATALOG: Course[] = [
  { id: 101, title: 'Angular Foundations', level: 'beginner', startDate: '2027-01-11', tuition: 1200, seatsLeft: 3 },
  // … four more courses
];

export class CourseList {
  protected courses = signal<Course[]>(CATALOG);
  // …
}
```

*Part of `course-list.ts`, shortened. The `Course` interface is in `src/app/features/courses/course.ts`.*

---

## Overview

A template can do more than display values. **Control flow** blocks decide what exists: `@if` adds and removes content (the elements and components in a false branch don't exist at all; they aren't hidden), `@for` repeats a block for each item and requires `track`, a unique id that lets Angular move and reuse existing rows instead of rebuilding the list, `@empty` sits beside a loop to show its empty state, and `@switch` picks one `@case` using `===`, with no fall-through. They're built into the template syntax and need no imports. **Pipes** format a value for display without changing the data: built-ins such as `date` and `currency`, or a custom pipe, which is a class with `@Pipe` and a `transform()` method. Pipes are pure, re-running only when their input changes by reference, so mutating an array won't update them. **Class and style bindings** change one element's appearance, and an **attribute directive** packages that kind of behavior so many elements can share it, binding to its host element through the `host` property. Pipes and directives must be in the using component's `imports`, and a missing directive is ignored without an error.

---

## Repeating Rows with `@for`

The template renders one card per course:

```html
<ul>
  @for (course of courses(); track course.id) {
    <li appHighlight class="course" [class.full]="course.seatsLeft === 0">
      <p class="position">{{ $index + 1 }} of {{ $count }}</p>
      …
      <h2>{{ course.title }}</h2>
      …
      <label><input type="checkbox" /> Interested</label>
    </li>
  }
</ul>
```

*Part of `course-list.html`. Everything inside the block repeats once per course, with `course` referring to the current one.*

`@for` is one of Angular's **control flow blocks**. Along with `@if` and `@switch`, these are part of the template syntax itself, so the component doesn't import anything to use them. The block reads the `courses` signal, so whenever the signal gets a new array, the list follows.

Inside the loop, Angular provides **contextual variables** describing the current position. Each card's small grey line, "1 of 5", uses two of them:

| Variable | Value |
|---|---|
| `$index` | Zero-based position of the current item |
| `$first` / `$last` | `true` for the first or last item |
| `$even` / `$odd` | `true` when the index is even or odd |
| `$count` | Number of items in the collection |

### Why `track` Is Required

The `track course.id` part isn't optional. When the list changes, Angular has to decide what to do with the rows it already rendered. Without more information, it can't tell whether a new array holds the same courses as before or different ones, and the safe answer would be to destroy every row and rebuild it. That's slow on long lists, and it's visibly wrong, because a rebuilt row loses whatever state it held. The **track expression** gives each item an identity. With `track course.id`, Angular matches old rows to new items by id: it keeps rows whose items are still there, creates and removes rows as items come and go, and moves rows that changed position.

The "Interested" checkbox on each card makes this visible. It isn't bound to anything, so whether it's ticked lives only in that one DOM element. If Angular rebuilt a row, its tick would disappear.

**Show it working:**

1. Tick **Interested** on Angular Foundations, then click **Sort by seats**. The list reorders by seats left, Angular Foundations moves to third place, and its tick moves with it. Angular moved the existing row instead of rebuilding it.
2. Click **Take one of the last seats** on Angular Foundations. The tick stays. As we'll see, taking a seat replaces that course with a brand-new object, but its id is the same, so Angular keeps the row and only updates its bindings.

**Optional experiment:** change `track course.id` to `track $index` and save. Tick **Interested** on the first card, then click **Sort by seats**. The tick stays in first place, now on the wrong course. Tracking by position tells Angular that "row 1" is still row 1, so it reuses each row in place and swaps the data under it. `$index` is only for simple lists that never reorder. Change it back.

**Optional experiment:** delete `; track course.id` entirely and save. The build fails with `NG5002: @for loop must have a "track" expression`. Put it back.

---

## The Empty State with `@empty`

At the end of the loop:

```html
  } @empty {
    <li class="empty">No courses are scheduled yet.</li>
  }
```

*The `@empty` block renders instead of the loop's content when the collection has no items.*

The toolbar buttons replace the signal's array:

```typescript
protected clearCatalog() {
  this.courses.set([]);
}

protected restoreCatalog() {
  this.courses.set(CATALOG);
}
```

*Setting the signal to an empty array, and back to the original catalog.*

**Show it working:** click **Clear catalog**. The cards disappear and "No courses are scheduled yet." takes their place. Click **Restore catalog** and the five courses return, with their original seat counts and no ticks: these are new rows.

A list that renders as blank space leaves the user unable to tell "nothing here" from "still broken". Attaching the empty case to its loop keeps the two together.

---

## Choosing a Label with `@switch`

Each card describes who the course is for, based on its `level`:

```html
@switch (course.level) {
  @case ('beginner') {
    <span>No experience needed</span>
  }
  @case ('intermediate') {
    <span>Some Angular experience</span>
  }
  @case ('advanced') {
    <span>For experienced developers</span>
  }
  @default {
    <span>Level not set</span>
  }
}
```

*Matching one value against several possibilities.*

When every branch compares the same value against a different possibility, `@switch` reads more clearly than a chain of conditions. Each `@case` is compared with strict equality (`===`). Unlike a JavaScript `switch`, there's no `break` and no fall-through: the matching case renders and nothing else does. `@default` catches any value we didn't plan for.

**Show it working:** Angular Foundations and Accessible Web Design say "No experience needed"; Testing Angular Apps says "For experienced developers".

---

## Conditional Content with `@if`

The bottom of each card depends on the seats left:

```html
@if (course.seatsLeft === 0) {
  <p class="waitlist">Waitlist only</p>
} @else if (course.seatsLeft <= 3) {
  <button (click)="takeSeat(course.id)">Take one of the last seats</button>
} @else {
  <button (click)="takeSeat(course.id)">Take a seat</button>
}
```

*A three-way conditional. Branches are tested top to bottom, and only the first match renders.*

`@if` works like an `if` statement: a condition in parentheses, content in braces, any number of `@else if` branches and an optional `@else`. It doesn't hide content; it **adds and removes** it. A branch that isn't rendered has no elements in the DOM at all.

Taking a seat updates the signal with a new array in which that one course is a new object:

```typescript
protected takeSeat(id: number) {
  this.courses.update((courses) =>
    courses.map((course) =>
      course.id === id ? { ...course, seatsLeft: course.seatsLeft - 1 } : course,
    ),
  );
}
```

*Replacing one course with a copy that has one fewer seat, and keeping the others as they were.*

**Show it working:** on State Management Patterns (one seat left), right-click **Take one of the last seats** and choose **Inspect**: the `<button>` is in the Elements panel. Click it. The button is replaced by "Waitlist only", and in the Elements panel the `<button>` element is gone, not hidden.

> **In older code:** conditionals and loops are written with the structural directives `*ngIf` and `*ngFor`, as in `<li *ngFor="let course of courses; trackBy: trackById">`. They had to be imported, had no `else if`, and made tracking optional. They have been deprecated since Angular 20.

---

## Formatting with Built-in Pipes

The card's dates and tuition come from the raw data, `'2027-01-11'` and `1200`, but render as "Monday, January 11, 2027" and "$1,200". **Pipes** do that formatting in the template:

```html
<p class="date-badge">{{ course.startDate | date: 'MMM d' | uppercase }}</p>
…
<p>Starts {{ course.startDate | date: 'fullDate' }}</p>
<p>Tuition: {{ course.tuition | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
```

*Pipes formatting a date two ways and a number as currency.*

The value left of the `|` goes into the pipe, and the pipe's result is what renders. A pipe changes only what the user sees: `tuition` is still the number `1200` in the class, so arithmetic and comparisons still work on it. Use a pipe when the transformation is purely presentational.

- **Parameters** follow colons. `date: 'fullDate'` picks a format, and `currency: 'USD' : 'symbol' : '1.0-0'` picks a currency, how to show it, and a **digits format** meaning no decimal places.
- **Chaining** passes one pipe's result into the next, left to right. The date badge formats the date as "Jan 11", and `uppercase` turns that string into "JAN 11".

Built-in pipes come from `@angular/common`, and like components and directives, each one must be in the `imports` of the component that uses it:

```typescript
@Component({
  imports: [CurrencyPipe, DatePipe, UpperCasePipe, SeatStatusPipe, Highlight],
  selector: 'app-course-list',
  // …
})
```

*Part of `course-list.ts`. The class name is the pipe's name with `Pipe` appended.*

**Optional experiment:** add `<pre>{{ course | json }}</pre>` just before the closing `</li>` and save. The build fails with `NG8004: No pipe found with name 'json'`. Now add `JsonPipe` to the import from `@angular/common` and to the `imports` array. Each card shows its course object as JSON text. The `json` pipe is a debugging tool for seeing exactly what a binding holds; remove it and its import when done.

---

## A Custom Pipe

The line "Seats left: 3 (Almost full)" uses a pipe we wrote:

```html
<p>Seats left: {{ course.seatsLeft }} ({{ course.seatsLeft | seatStatus }})</p>
```

```typescript
@Pipe({
  name: 'seatStatus',
})
export class SeatStatusPipe implements PipeTransform {
  transform(seatsLeft: number, almostFullAt = 3): string {
    if (seatsLeft === 0) {
      return 'Full';
    }
    return seatsLeft <= almostFullAt ? 'Almost full' : 'Open';
  }
}
```

*`src/app/features/courses/seat-status-pipe.ts`, generated with `ng generate pipe features/courses/seat-status`. It turns a seat count into a label.*

- **`name`** is what templates write after the `|`.
- **`transform()`** does the work. Its first parameter is the piped value, and any further parameters are the ones passed after colons, so `seatStatus: 5` would set `almostFullAt` to 5.
- The **return value** is what renders.

It's in `CourseList`'s `imports` alongside the built-in pipes.

### Pure Pipes

Pipes are **pure** by default: Angular remembers each pipe's last input and parameters, and calls `transform()` again only when one of them changes. Comparison is by reference, just like signals, so mutating an array or object wouldn't re-run a pipe that receives it. Our code never mutates: `takeSeat()` builds new objects, and this pipe receives a plain number anyway.

**Optional experiment:** add `` console.log(`seatStatus ran for ${seatsLeft}`); `` as the first line of `transform()` and save. Then, with the **Console** open:

1. Reload the page. The pipe runs five times, once per card.
2. Click **Take a seat** on TypeScript Deep Dive. One new line: `seatStatus ran for 11`. The other cards' inputs didn't change, so their pipes didn't run.
3. Hover over the cards and click **Sort by seats**. No new lines. The page updated, but no pipe's input changed.

Remove the `console.log` when done.

---

## Class and Style Bindings

Full courses are greyed out, and each card has a bar whose width and color reflect the seats left:

```html
<li appHighlight class="course" [class.full]="course.seatsLeft === 0">
…
<div
  class="seats-bar"
  [class]="{ low: course.seatsLeft <= 3, plenty: course.seatsLeft >= 10 }"
  [style.width.px]="course.seatsLeft * 10"
></div>
```

*A single class binding, an object class binding, and a style binding with a unit suffix.*

```css
.full {
  color: gray;
}

.seats-bar.low {
  background-color: firebrick;
}

.seats-bar.plenty {
  background-color: seagreen;
}
```

*Part of `course-list.css`. The stylesheet decides what each class looks like; the bindings decide which elements get it.*

- **`[class.full]`** adds the `full` class when its expression is truthy and removes it when it's falsy.
- **`[class]`** bound to an object toggles several classes at once: each key is applied when its value is truthy.
- **`[style.width.px]`** sets one inline style. The `.px` suffix appends the unit, so we can bind a plain number.

All of them leave the element's other classes alone, so the static `class="course"` and `class="seats-bar"` stay put. Prefer class bindings, which keep visual details in the stylesheet and give the state a name. A style binding fits when the value is genuinely computed, like this bar's width.

**Show it working:** click **Take a seat** on TypeScript Deep Dive until it has 9 seats. The bar shrinks 10 pixels each time and turns from green to blue when the `plenty` class drops off. In the Elements panel, Testing Angular Apps' `<li>` has `class="course full"`, and each bar has an inline `style="width: …px"`.

---

## A Custom Attribute Directive

Hover over a card: its background turns light yellow. That's the `appHighlight` attribute on each `<li>`, which applies a directive we wrote:

```typescript
@Directive({
  selector: '[appHighlight]',
  host: {
    '[class.highlighted]': 'isHovered()',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)',
  },
})
export class Highlight {
  protected isHovered = signal(false);
}
```

*`src/app/shared/highlight.ts`, generated with `ng generate directive shared/highlight`. It tracks hover state in a signal and toggles a class on the element it's placed on.*

A **directive** is a class that adds behavior to an element. An **attribute directive** is applied like an attribute. Its selector, `[appHighlight]`, is a CSS **attribute selector**, so the directive attaches to any element carrying that attribute. The `app` prefix keeps it visibly distinct from real HTML attributes.

The element a directive sits on is its **host**, and the `host` property binds to it with the same syntax as a template. `'[class.highlighted]'` is a class binding, and `'(mouseenter)'` and `'(mouseleave)'` are event bindings that update the signal. The directive never touches the DOM directly; it holds state in a signal, and Angular keeps the host's class in sync.

The `highlighted` class itself is styled in `course-list.css`, the stylesheet of the component that uses the directive. Directives suit behavior that applies to many different elements and brings no markup of its own. If behavior needs its own markup, it's a component.

**Show it working:** hover over a card and watch its `<li>` in the Elements panel. `highlighted` is added to its classes on mouse enter and removed on leave. Only the hovered card changes, because each `<li>` gets its own `Highlight` instance with its own signal.

**Optional experiment:** remove `Highlight` from `CourseList`'s `imports` array and save. The build succeeds, and hovering does nothing. An unrecognized attribute is just an attribute, so a missing directive import fails silently. Put it back.

### Components Are Directives with a Template

Compare the two decorators in this project:

```typescript
@Component({ selector: 'app-course-list', templateUrl: './course-list.html', /* … */ })
export class CourseList { … }

@Directive({ selector: '[appHighlight]', host: { /* … */ } })
export class Highlight { … }
```

*A component renders its own DOM; a directive changes an element someone else wrote.*

To Angular, a component *is* a directive, one that also has a template. That explains why both go in `imports`, and why components usually use element selectors while directives use attribute selectors. An element can match only one component, because only one thing can own its content, but it can carry any number of directives, including on a component's own tag.

**Optional experiment:** in `src/app/app.ts`, import `Highlight` from `./shared/highlight` and add it to `imports`. In `app.html`, change the tag to `<app-course-list appHighlight />`. Hover over the page and inspect `<app-course-list>`: it gains `class="highlighted"`. There's no yellow, because `App`'s stylesheet has no `.highlighted` rule, but the directive is running on the component's host element. Undo both changes.

> **In older code:** directives declare host bindings with the `@HostBinding` and `@HostListener` decorators on class members instead of the `host` property. Templates also use the `ngClass` and `ngStyle` directives, as in `[ngClass]="{ full: isFull }"`, which do what `[class]` and `[style]` bindings now do without an import.

---

## Key Takeaways

- `@if`, `@for` and `@switch` are built into the template syntax. `@if` adds and removes content rather than hiding it.
- `@for` requires `track`, which gives each item an identity so Angular moves and reuses rows instead of rebuilding them. Track by a unique id.
- `@empty` keeps a loop's empty state next to the loop. `@switch` compares one value against each `@case` with `===` and no fall-through.
- Pipes format values for display without changing the data. Built-in and custom pipes must be in the component's `imports`; parameters follow colons, and chained pipes run left to right.
- A custom pipe is a class with `@Pipe` and a `transform()` method. Pipes are pure, re-running only when their input or parameters change.
- `[class.name]`, `[class]` with an object, and `[style.property]` change one element's appearance. Prefer classes to inline styles.
- An attribute directive adds reusable behavior to any element, binding to its host with the `host` property. A component is a directive with a template.
