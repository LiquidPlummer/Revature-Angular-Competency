# Built-in Control Flow

So far every element in a template has rendered exactly once. Real screens need more than that: a message that appears only when a course is full, one card per course in a list, a different label for each level. Angular's **control flow blocks**, `@if`, `@for` and `@switch`, add, repeat and choose between pieces of a template. They're part of the template syntax itself, so they need no imports.

The examples in these notes use a component holding a list of courses in a signal:

```typescript
interface Course {
  id: number;
  title: string;
  seatsLeft: number;
  level: 'beginner' | 'intermediate' | 'advanced';
}

export class CourseList {
  protected courses = signal<Course[]>([
    { id: 101, title: 'Angular Foundations', seatsLeft: 3, level: 'beginner' },
    { id: 102, title: 'TypeScript Deep Dive', seatsLeft: 12, level: 'intermediate' },
    { id: 103, title: 'Testing Angular Apps', seatsLeft: 0, level: 'advanced' },
  ]);
}
```

*A signal holding an array of course objects, typed by a `Course` interface.*

---

## `@if` and `@else`

`@if` renders its block only when its condition is true:

```html
@if (course.seatsLeft === 0) {
  <p>This course is full.</p>
} @else if (course.seatsLeft <= 3) {
  <p>Only {{ course.seatsLeft }} seats left!</p>
} @else {
  <p>Seats available.</p>
}
```

*A three-way conditional. Branches are tested top to bottom, and only the first match renders.*

The syntax mirrors an `if` statement in TypeScript: a condition in parentheses, the content in braces, and any number of `@else if` branches before an optional `@else`. The braces are required even when a branch holds a single element.

`@if` doesn't hide content; it **adds and removes** it. When the condition is false, the block's elements aren't in the DOM at all, and any component inside it is never created. That's different from hiding an element with CSS, where it still exists and its component still runs. When the condition becomes true, Angular creates the block's content; when it turns false again, Angular destroys it.

Because a condition is a template expression, it can read signals, and the block follows them: `@if (isFull())` shows and hides its content whenever the `isFull` signal changes.

---

## `@for` and Why `track` Is Required

`@for` repeats its block once for each item in a collection:

```html
<ul>
  @for (course of courses(); track course.id) {
    <li>{{ course.title }}: {{ course.seatsLeft }} seats left</li>
  }
</ul>
```

*One list item per course. Inside the block, `course` refers to the current item.*

The `track` expression is required. Leaving it out is a build error, `NG5002: @for loop must have a "track" expression`, and the reason is worth understanding.

### The Problem `track` Solves

When the list changes, Angular has to decide what to do with the DOM it already rendered. Suppose a new array of three courses arrives, perhaps reloaded from a server. Are they the same three courses as before, or three different ones? Each is a new object, so by reference they're all different, and without more information Angular would have to destroy every row and rebuild it.

Rebuilding is slow on long lists, and it's visibly wrong: a rebuilt row loses its state, so a focused input loses focus and a half-typed value disappears. The `track` expression gives each item an **identity**. With `track course.id`, Angular matches old rows to new items by id and does the minimum: it keeps rows whose items are still there, creates rows for new items, removes rows for items that are gone, and moves rows that changed position.

### Choosing a Track Expression

- **A unique id**, when the items have one. This is almost always the right answer: `track course.id`.
- **`$index`**, the item's position, only for simple lists of values with no identity, such as strings, that are never reordered or removed from the middle. Remove the first item and every other item's index shifts, so Angular treats them all as changed.

If two items produce the same track value, Angular can't tell them apart. In development it warns in the console with `NG0955: The provided track expression resulted in duplicated keys`, naming the duplicates.

### Contextual Variables

Inside a `@for` block, Angular provides some values about the current position:

| Variable | Value |
|---|---|
| `$index` | Zero-based position of the current item |
| `$first` / `$last` | `true` for the first or last item |
| `$even` / `$odd` | `true` when the index is even or odd |
| `$count` | Number of items in the collection |

```html
@for (course of courses(); track course.id) {
  <p>{{ $index + 1 }} of {{ $count }}: {{ course.title }}</p>
}
```

*Numbering each course with its position and the total.*

### `@empty`

An `@empty` block, attached to the end of the loop, renders when the collection has no items:

```html
@for (course of courses(); track course.id) {
  <li>{{ course.title }}</li>
} @empty {
  <li>No courses are scheduled yet.</li>
}
```

*A loop with an empty state. When `courses()` is an empty array, only the `@empty` block renders.*

A list that renders as blank space is a confusing screen: the user can't tell "nothing here" from "still broken". Keeping the empty case attached to the loop it belongs to makes it easy to remember and keeps the two from drifting apart.

---

## `@switch`

When every branch compares the same value against a different possibility, `@switch` is clearer than a chain of `@else if`:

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

*Matching a course's level against three cases, with a fallback for anything else.*

Each `@case` is compared with strict equality (`===`). Unlike JavaScript's `switch`, there's no `break` and no fall-through: the matching case renders and nothing else does. `@default` is optional, and it's worth including to catch values we didn't plan for.

---

> **In older code:** conditionals and loops are written with the structural directives `*ngIf` and `*ngFor`, as in `<p *ngIf="isFull">Full</p>` and `<li *ngFor="let course of courses; trackBy: trackById">`. They had to be imported (`NgIf`, `NgFor` or `CommonModule`), had no `else if`, and made tracking optional, so it was routinely left out. They have been deprecated since Angular 20, and `ng generate @angular/core:control-flow` converts a project to the built-in blocks.

---

## Key Takeaways

- `@if`, `@for` and `@switch` are built into the template syntax and need no imports.
- `@if` with `@else if` and `@else` adds and removes content. A false branch's elements don't exist, and components inside it are never created.
- `@for` requires `track`, which gives each item an identity so Angular can reuse existing rows instead of rebuilding the list. Track by a unique id; use `$index` only for simple lists that never reorder.
- `$index`, `$first`, `$last`, `$even`, `$odd` and `$count` describe the current position inside a loop.
- `@empty` renders when the collection has no items, keeping the empty state next to its loop.
- `@switch` compares one value with `===` against each `@case`, with no fall-through and an optional `@default`.
