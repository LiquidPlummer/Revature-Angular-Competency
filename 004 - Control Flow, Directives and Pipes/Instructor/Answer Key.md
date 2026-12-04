# Answer Key: Control Flow, Directives and Pipes

## 001 - Built-in Control Flow

**Q1:** `@if` adds and removes content rather than hiding it. How is that different from hiding an element with CSS, and what does it mean for a component inside the block?

**A:** When an `@if` condition is false, the block's elements **aren't in the DOM at all**. Hiding with CSS leaves the element in place, just invisible. So a component inside a false `@if` is **never created**: its constructor doesn't run and it holds no state. When the condition becomes true, Angular creates the content; when it turns false again, Angular destroys it.

```html
@if (course.seatsLeft === 0) {
  <p>This course is full.</p>
} @else if (course.seatsLeft <= 3) {
  <p>Only {{ course.seatsLeft }} seats left!</p>
} @else {
  <p>Seats available.</p>
}
```

Discussion point: the destroy-and-recreate behavior is a practical consequence. Any state inside the block, such as a half-typed input, is lost when the condition flips. That's usually what we want, and it's worth knowing when it isn't.

---

**Q2:** Why does Angular require a `track` expression on every `@for`? What would it have to do with the existing rows when the list changes if it had no way to identify items?

**A:** When the list changes, Angular must decide which existing rows correspond to which new items. A new array of new objects gives it no way to tell: by reference, every item is different. Without an identity, the safe answer is to **destroy every row and rebuild it**, which is slow on long lists and visibly wrong, because rebuilt rows lose their state (focus, typed text, a ticked checkbox). The **track expression** gives each item an identity, so Angular keeps rows whose items are still there, creates and removes rows as items come and go, and **moves** rows that changed position.

```html
@for (course of courses(); track course.id) {
  <li>{{ course.title }}</li>
}
```

Discussion point: leaving `track` out is a build error, `NG5002: @for loop must have a "track" expression`. Making it mandatory was deliberate: the old `*ngFor` made tracking optional, and it was routinely left out.

---

**Q3:** Why is a unique id usually a better track expression than `$index`?

**A:** An id stays with its item wherever the item moves. `$index` is the item's **position**, so it identifies a slot, not an item. Remove the first item and every other item's index shifts, so Angular treats them all as changed. Sort the list and Angular reuses each row in place with different data under it, so any DOM state, such as a ticked checkbox, stays in its position and ends up on the wrong item. `$index` is acceptable only for simple lists of values with no identity that are never reordered or removed from the middle.

Discussion point: two items with the same track value can't be told apart. In development, Angular warns `NG0955: The provided track expression resulted in duplicated keys`.

---

**Q4:** What problem does an `@empty` block solve for the person using the screen, and why keep it attached to the loop?

**A:** A list with no items otherwise renders as **blank space**, and the user can't tell "there's nothing here" from "the page is broken or still loading". `@empty` renders a message instead whenever the collection has no items. Attaching it to the loop keeps the empty case next to the code it belongs to, so it's easy to remember and the two don't drift apart, and it avoids wrapping the loop in a separate `@if (courses().length > 0)`.

```html
@for (course of courses(); track course.id) {
  <li>{{ course.title }}</li>
} @empty {
  <li>No courses are scheduled yet.</li>
}
```

---

**Q5:** When does `@switch` read more clearly than a chain of `@else if`, and how does its matching differ from a JavaScript `switch`?

**A:** `@switch` fits when **every branch compares the same value** against a different possibility, such as a course's level. Each `@case` is compared with **strict equality** (`===`). Unlike JavaScript's `switch`, there's **no `break` and no fall-through**: the matching case renders and nothing else does. `@default` is optional, and worth including to catch values we didn't plan for.

```html
@switch (course.level) {
  @case ('beginner') { <span>No experience needed</span> }
  @case ('advanced') { <span>For experienced developers</span> }
  @default { <span>Level not set</span> }
}
```

Discussion point: when branches test different conditions (seats left, then a date, then a flag), an `@if` chain is the right tool.

---

## 002 - Attribute Directives

**Q1:** Why are class bindings usually preferred to style bindings, and when is a style binding the right tool?

**A:** A **class binding** keeps visual details in the stylesheet and gives the state a **name**: the template says *when* a course is `full`, and the CSS says what full looks like. Changing the look then means editing CSS, not hunting through templates. A **style binding** is right when the value is **genuinely computed**, such as a progress bar's width.

```html
<li class="course" [class.full]="course.seatsLeft === 0">{{ course.title }}</li>
<div class="bar" [style.width.px]="course.seatsLeft * 10"></div>
```

Discussion point: both forms touch only what they name, so `[class.full]` and a `[class]` object combine with a static `class` attribute rather than replacing it. A unit suffix such as `.px` lets a style binding take a plain number.

---

**Q2:** When does behavior call for a custom attribute directive rather than a class binding in a template, and when does it call for a component instead?

**A:** A class binding handles **one element's** appearance in one template. A **directive** packages behavior we want on **many different elements**, written once: highlighting on hover, auto-focusing an input, a tooltip, restricting what can be typed into a field. The test for a component is markup: a directive brings **no markup of its own** and modifies an element someone else wrote. If the behavior needs its own markup, it's a component.

---

**Q3:** What is a directive's host, and how does the `host` property let a directive change it without touching the DOM directly?

**A:** The **host** is the element the directive is attached to. The `host` property declares bindings on that element with the **same syntax as a template**: each key is a binding, and each value is an expression evaluated against the directive. The directive holds state in a signal, and Angular keeps the host in sync with it, exactly as it does for a component's template.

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

Discussion point: each element carrying the attribute gets its own directive instance, so each has its own hover state. Older code does the same with the `@HostBinding` and `@HostListener` decorators.

---

**Q4:** A component missing from `imports` fails the build, but a directive missing from `imports` produces no error at all. Why the difference?

**A:** An attribute directive matches an **ordinary attribute**, and an unknown attribute is valid HTML. Without the import, nothing in that template provides a directive for `appHighlight`, so the compiler sees a plain attribute and has nothing to complain about. The directive **silently doesn't run**. An unknown element such as `<app-course-card>` isn't valid, so the compiler reports it (`NG8001`); a pipe that can't be found fails too (`NG8004`).

Discussion point: when a directive "does nothing", check the using component's `imports` first.

---

**Q5:** In what sense is a component a directive, and why can an element match only one component while carrying many directives?

**A:** To Angular, a **component is a directive with a template**. Both are classes with a decorator, both attach to elements by a selector, both go in `imports`, and both can bind to their host. The difference is that a component **renders its own DOM**, while a directive modifies an element someone else wrote. Only one thing can own an element's content, so an element can match **at most one component**. It can carry any number of directives, including on a component's own tag: `<app-course-card appHighlight>`.

```typescript
@Component({ selector: 'app-course-card', templateUrl: './course-card.html' })
export class CourseCard {}

@Directive({ selector: '[appHighlight]' })
export class Highlight {}
```

Discussion point: this also explains the selector convention. Components usually use element selectors; directives usually use attribute selectors so they can attach to any element.

---

## 003 - Pipes

**Q1:** Why format a value with a pipe in the template instead of storing the formatted string in the class?

**A:** A pipe changes **only what the user sees**. The underlying value stays a real number or date, so arithmetic and comparisons still work, and sending it to a server sends the right type. Storing `"$1,200.00"` in the class breaks all of that, and fixes one currency and one format at the moment the value is created.

```html
<p>{{ course.tuition | currency }}</p>   <!-- $1,200.00 -->
<p>{{ course.tuition }}</p>              <!-- 1200 -->
```

---

**Q2:** When does a transformation belong in a `computed()` signal rather than a pipe?

**A:** A pipe is for transformations that are **purely presentational**: currency symbols, date formats, capitalization. If the transformed value is **needed in logic**, it belongs in the class, usually as a `computed()` signal, where code can read it. **Deriving a new collection**, such as filtering or sorting a list, also belongs in a `computed()`: pipes are meant for formatting single values.

---

**Q3:** Why does the order of chained pipes matter?

**A:** Chained pipes run **left to right**, and each one receives what the previous one **returned**, not the original value. A pipe needs input of the kind it handles.

```html
{{ course.startDate | date: 'fullDate' | uppercase }}   <!-- MONDAY, JANUARY 11, 2027 -->
```

Here `date` turns a date into a string, and `uppercase` capitalizes that string. Reversed, `date` would receive a capitalized string instead of a date.

Discussion point: pipes also bind more loosely than other operators, so in `{{ price + fee | currency }}` the sum is formatted. Parenthesize anything more complex, such as a ternary, before a pipe.

---

**Q4:** What does it mean that pipes are pure, and why does that make them cheap to use?

**A:** A **pure** pipe (the default) remembers its last input and parameters and calls `transform()` again **only when one of them changes**, compared by reference. A template may be checked many times while its values stay the same, and the pipe runs once. In a list, taking a seat on one course re-runs only that row's pipe; hovering or reordering rows re-runs none.

---

**Q5:** Why doesn't adding an item to an array with `push()` re-run a pipe that receives the array?

**A:** Pure pipes compare their input **by reference**, just like signals. `push()` changes the array in place, so the reference is the same and Angular concludes nothing changed: the pipe keeps showing its old result. Producing a new array fixes it, and code already written that way for signals works with pure pipes automatically.

```typescript
this.names().push('Ben');                         // a pipe on names() will NOT re-run
this.names.update((names) => [...names, 'Ben']);  // a new array, so it will
```

Discussion point: this is the same trap as the Signals unit's `push()` question, for the same reason.
