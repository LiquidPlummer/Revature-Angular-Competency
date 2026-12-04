# Control Flow

So far every template we've written has rendered a fixed set of elements. In this lab we'll make a template make decisions: repeat a block once per course with `@for` and its required `track` expression, show an empty state with `@empty`, branch on a condition with `@if`, `@else if` and `@else`, and choose between known values with `@switch`, `@case` and `@default`.

By the end, the page lists a whole course catalog, flags courses that are nearly full, describes how each one meets, and says something sensible when the catalog is empty.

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

The page shows a **Course Catalog** heading, a **Spring 2027** subheading, and a single course:

```
Intro to Angular
Taught by Elena Marsh
```

The project has a `CourseList` component, already nested inside `App`, and a `Course` interface in `src/app/course.ts` describing the shape of the data. The component holds five courses, but its template only shows the first one. All of our work happens in `src/app/course-list/`.

## Guided Walkthrough

### Step 1: Look at the Data

Open `src/app/course-list/course-list.ts`. Above the component, a `CATALOG` constant holds five courses, and the class keeps them in a signal:

```typescript
protected courses = signal<Course[]>(CATALOG);
```

*The catalog, held in a signal so the template updates whenever it changes.*

Each course has an `id`, a `title`, an `instructor`, a `seatsLeft` count and a `format`. The data is deliberately varied: seat counts of 12, 3, 0, 24 and 1, and formats of `in-person`, `online` and `hybrid`. That spread will exercise every branch we write.

Now open `course-list.html`:

```html
<article>
  <h3>{{ courses()[0].title }}</h3>
  <p>Taught by {{ courses()[0].instructor }}</p>
</article>
```

*The starter template, reaching into the array for the first course only.*

`courses()[0]` reads the signal and takes the first item. To show all five this way, we'd have to copy the block five times, and it would still break the moment the catalog changed size. We need the template to repeat itself.

### Step 2: Repeat a Block with `@for`

Replace the whole `<article>` block in `course-list.html` with a loop:

```html
@for (course of courses(); track course.id) {
  <article>
    <h3>{{ course.title }}</h3>
    <p>Taught by {{ course.instructor }}</p>
  </article>
}
```

*One `<article>` per course. Inside the block, `course` refers to the current one.*

Save. All five courses render, from Intro to Angular down to Version Control with Git.

The first line has three parts:

- **`course of courses()`**: for each item in the collection, call it `course`. The parentheses on `courses()` read the signal, as always.
- **`track course.id`**: how Angular identifies each item when the list changes.
- **The braces**: everything inside is the block that repeats.

`@for` is one of Angular's **control flow blocks**. They're part of the template syntax, so there's nothing to import.

`track` is **required**. When the array changes, Angular needs a stable identity for each item so it can keep, move or remove the existing DOM elements instead of destroying and rebuilding all of them. Track by a unique property; an `id` is ideal. `track $index`, the item's position, is a fallback for simple lists that never reorder.

Try deleting `; track course.id` and saving. The build fails with `NG5002: @for loop must have a "track" expression`. Put it back.

### Step 3: Branch with `@if` and `@else`

Some of these courses are nearly full and one has no seats at all. Let's say something different in each case.

Inside the `<article>`, below the instructor line, add:

```html
@if (course.seatsLeft > 0) {
  <p>{{ course.seatsLeft }} seats left.</p>
} @else {
  <p>Waitlist only.</p>
}
```

*Showing a seat count when there are seats, and a waitlist message when there aren't.*

Save. Four courses show a seat count; Web Accessibility, at zero, shows "Waitlist only."

The condition is any expression, and the block renders when it's truthy. `@else` is optional, and an `@if` on its own is perfectly normal. A branch that doesn't render isn't hidden; its elements aren't in the DOM at all. Right-click "Waitlist only." and choose **Inspect** to see that Web Accessibility's `<article>` has no seat-count paragraph.

### Step 4: Add a Middle Branch with `@else if`

Three seats left and twenty-four seats left aren't the same situation. Replace the `@if` block with a three-way version:

```html
@if (course.seatsLeft > 5) {
  <p>Plenty of seats available.</p>
} @else if (course.seatsLeft > 0) {
  <p>Hurry: only {{ course.seatsLeft }} seats left.</p>
} @else {
  <p>Waitlist only.</p>
}
```

*Three branches. Angular tests them top to bottom and renders the first one that matches.*

Save. Intro to Angular and Database Design now say "Plenty of seats available.", TypeScript Fundamentals and Version Control with Git say "Hurry", and Web Accessibility still says "Waitlist only."

Version Control with Git reads "Hurry: only 1 seats left." That's a reminder that a conditional chain covers only the cases we wrote. We can chain as many `@else if` branches as we like, exactly like an `if`/`else if` chain in TypeScript.

### Step 5: Branch on a Value with `@switch`

An `@if` chain gets unwieldy when we're comparing one value against a list of known options. `format` is that kind of value, so it's a job for `@switch`.

Below the `@if` chain, still inside the `<article>`, add:

```html
@switch (course.format) {
  @case ('in-person') {
    <p>Meets on campus, Tuesdays and Thursdays.</p>
  }
  @case ('online') {
    <p>Fully online, work at your own pace.</p>
  }
  @default {
    <p>Schedule to be announced.</p>
  }
}
```

*Matching `format` against two known values, with a fallback for anything else.*

Save. Intro to Angular and Database Design meet on campus, TypeScript Fundamentals and Version Control with Git are online, and Web Accessibility, the `hybrid` course, falls through to `@default` because we never wrote a `@case` for it.

Two differences from TypeScript's `switch` statement:

- There's **no `break`**. Cases don't fall through, so there's nothing to forget.
- `@default` is optional. If no case matches and there's no default, nothing renders.

Each case is compared with strict equality, so `@case ('in-person')` matches only that exact string.

### Step 6: Handle the Empty Case with `@empty`

So far the loop always has data. Let's give ourselves a way to empty it.

Add two methods to the class in `course-list.ts`, below the `courses` signal:

```typescript
protected clearCatalog() {
  this.courses.set([]);
}

protected restoreCatalog() {
  this.courses.set(CATALOG);
}
```

*Setting the signal to an empty array, and back to the full catalog.*

Add two buttons to `course-list.html`, just under the `<h2>`:

```html
<button (click)="clearCatalog()">Clear catalog</button>
<button (click)="restoreCatalog()">Restore catalog</button>
```

*Buttons that call the new methods.*

Save and click **Clear catalog**. Every course disappears, leaving blank space under the buttons. That's technically correct, but a user can't tell "no courses" from "something broke".

Attach an `@empty` block to the end of the loop, right after the `@for` block's closing brace:

```html
} @empty {
  <p>No courses are listed for this term.</p>
}
```

*An empty state, rendered only when the collection has no items.*

Save and click **Clear catalog** again. This time "No courses are listed for this term." appears. Click **Restore catalog** and the five courses come back.

`@empty` belongs to `@for` and renders only when the collection is empty. It saves wrapping the whole loop in an `@if (courses().length > 0)`, and keeps the empty state next to the loop it belongs to.

### Step 7: Check the Shape of the Template

`course-list.html` now nests like this:

```
<h2> and two buttons
@for                      one <article> per course
  @if / @else if / @else  seat availability
  @switch / @case         format description
@empty                    message when the catalog is cleared
```

*The finished template's structure.*

Blocks nest freely, and conditionals inside a loop are normal. Keep an eye on the closing braces: a missing one produces a template error that can point at the end of the file rather than at the real problem, so consistent indentation pays off.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: Office Hours

Generate a component called `office-hours` and show it in `App` below the course list.

Give it a signal holding five appointments, each with an `id`, a `student` name, a `day`, and a `status` of `'confirmed'`, `'pending'` or `'cancelled'`. In its template:

- Render one block per appointment with `@for` and a proper `track`.
- Show a different message for each status with `@switch`, plus a `@default`.
- Show "Today" when an appointment's `day` matches a `today` property on the class, and the day's name otherwise.
- Add a button that empties the list, and an `@empty` message for when it's empty.

### Exercise 2: Loop Context Variables

Inside a `@for` block, Angular provides **contextual variables** about the current position: `$index` (zero-based), `$first`, `$last`, `$even`, `$odd` and `$count`. In the course list:

1. Number each course "1 of 5", "2 of 5" and so on. `$index` starts at zero, so adjust it to read naturally.
2. Show the word "Featured" on the first course only.
3. After the last course, inside the loop, show "That's the whole catalog."

Clear and restore the catalog to check that the numbering and the final line still behave.

### Exercise 3: Watch `track` Go Wrong

Add a method that reverses the order of the `courses` signal, and a button that calls it. (Build a new array rather than reversing the existing one in place.) Then add an `<input type="text">` inside each `<article>`.

Type something different into two of the inputs and click the reverse button. With `track course.id`, the typed text follows its course to its new position. Now change the loop to `track $index`, type into two inputs again, and reverse. Note where the text ends up, and explain the difference in a one-line comment in the template. Change `track` back to `course.id` when you're done.
