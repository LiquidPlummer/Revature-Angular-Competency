# Signals and Data Binding

This project is a single course page: two enrollment countdowns, a course panel with live seat counts, and an enrollment form. Through it we'll explore how Angular finds out that the screen needs updating, signals with `signal()`, `computed()`, and `effect()`, all four kinds of data binding, along with `$event`, key modifiers, and template reference variables, and the change detection process that ties them together.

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

Open `http://localhost:4200`. We should see a "Course Catalog" heading and four boxes: two countdowns, the Angular Foundations course panel, and an Enroll form. Keep the browser's dev tools (**F12**) open on the **Console** as we go.

---

## Overview

A template describes what the screen should show, and **change detection** is how Angular keeps the screen matching the data. But Angular doesn't watch every variable. It refreshes a component only when it has a reason to: an event bound in that component's template fired, or a **signal** the template reads changed. A plain property changed anywhere else, such as in a timer, leaves the screen stale with no error, and that's the bug signals exist to prevent. A signal holds a value, is read by calling it, and is changed with `set()` or `update()`, always with new arrays and objects rather than mutation. `computed()` derives values from other signals and keeps them correct automatically, while `effect()` reaches outside the app. **Data binding** is how signals reach the template: `{{ }}` and `[property]` carry values in, `(event)` carries events out, and `[(ngModel)]` does both for a form field. Because signals record who reads them, a change refreshes exactly the components that display it and nothing else.

---

## The Frozen Countdown

Watch the first two boxes for a few seconds. Both say "Enrollment closes in 60 seconds". The **Signal** box counts down; the **Plain property** box stays at 60.

Their code is almost identical. Here's the plain one:

```typescript
export class PlainCountdown {
  protected secondsLeft = 60;

  constructor() {
    setInterval(() => {
      if (this.secondsLeft > 0) {
        this.secondsLeft = this.secondsLeft - 1;
      }
    }, 1000);
  }
}
```

*`src/app/features/countdown/plain-countdown/plain-countdown.ts`, shortened. Every second, a timer decrements a plain property.*

And the signal one:

```typescript
export class SignalCountdown {
  protected secondsLeft = signal(60);

  constructor() {
    setInterval(() => {
      if (this.secondsLeft() > 0) {
        this.secondsLeft.update((seconds) => seconds - 1);
      }
    }, 1000);
  }
}
```

*`src/app/features/countdown/signal-countdown/signal-countdown.ts`. The same timer, holding the value in a signal.*

The plain property *is* decreasing; the screen just never hears about it. Angular's templates are **declarative**: they describe what the screen should show, and **change detection** is the process that keeps the screen matching the data. But assigning a property is a plain JavaScript write, and Angular doesn't watch every variable. It refreshes a component only when it has a reason to think something changed, and a current Angular app has two such reasons:

- **An event the template handles**, such as a click bound with `(click)`.
- **A signal changing.** A signal tells Angular when its value changes and which templates display it.

The timer's assignment is neither, so `PlainCountdown` is never refreshed. The signal's `update()` is the second kind, so `SignalCountdown` refreshes every second.

**Show it working:** click **Refresh** in the Plain property box. Its number jumps to the right value. The button's handler is empty:

```typescript
protected refresh() {
  // Intentionally empty: handling the click is enough to make Angular check this component.
}
```

*The handler does nothing; the click itself is the first kind of reason to refresh.*

Angular handled an event from this component's template, so it checked the component and updated whatever had changed. That's the bug pattern worth remembering: **the value is right, the screen is wrong, and nothing errored.** The question to ask is how Angular was supposed to find out about the change. Holding state in signals is the answer.

---

## Signals and `computed()`

The course panel keeps all its state in signals:

```typescript
export class CourseDetail {
  protected title = signal('Angular Foundations');
  protected instructor = signal('Dana Reyes');
  protected capacity = signal(25);
  protected seatsTaken = signal(22);

  protected seatsLeft = computed(() => this.capacity() - this.seatsTaken());
  protected isFull = computed(() => this.seatsLeft() === 0);
  // …
}
```

*Part of `src/app/features/courses/course-detail/course-detail.ts`. Four signals, and two computed signals derived from them.*

A signal is read by calling it, as in `this.capacity()` or `{{ title() }}`. Reading one inside a template or a `computed()` registers that reader as a dependency, which is how the signal knows whom to notify.

`seatsLeft` and `isFull` are **computed signals**. Neither is ever assigned. Each is defined as a relationship ("seats left is capacity minus seats taken"), and Angular keeps it true: change `seatsTaken` and both recalculate. A computed signal is **cached** (recalculated only when a signal it reads changes), **read-only** (it has no `set()`), and **pure** (it only reads signals and returns a value).

**Optional experiment:** in `course-detail.html`, change `{{ seatsLeft() }}` to `{{ seatsLeft }}` and save. The page shows something like `[Computed (seatsLeft): 3]`, and the terminal warns `NG8109: seatsLeft is a function and should be invoked`. Forgetting the parentheses is the most common signal mistake. Put them back.

---

## Event and Property Binding

The panel's buttons use the two one-way bindings:

```html
<p>{{ seatsLeft() }} of {{ capacity() }} seats left{{ isFull() ? ' (full)' : '' }}</p>

<button (click)="enroll()" [disabled]="isFull()" [attr.aria-label]="'Enroll in ' + title()">
  Enroll
</button>
<button (click)="withdraw()" [disabled]="seatsTaken() === 0">Withdraw</button>
```

*Part of `course-detail.html`. Interpolation, event binding, property binding, and attribute binding together.*

```typescript
protected enroll() {
  this.seatsTaken.update((taken) => taken + 1);
}
```

*The click handler updates a signal with `update()`, which derives the new value from the current one.*

- **Interpolation**, `{{ }}`, inserts a value as text. The ternary shows that template expressions can do simple logic.
- **Event binding**, `(click)="enroll()"`, runs a statement when the event fires.
- **Property binding**, `[disabled]="isFull()"`, assigns a value to a property of the element object.
- **Attribute binding**, `[attr.aria-label]`, sets an HTML attribute that has no matching DOM property. Screen readers announce the label.

**Show it working:** click **Enroll** three times. The text counts down to "0 of 25 seats left (full)" and the Enroll button disables itself. We never wrote code to disable it: `enroll()` changes `seatsTaken`, `seatsLeft` and `isFull` follow, and the binding follows them. Click **Withdraw** and it enables again. In the Elements panel, the Enroll button carries `aria-label="Enroll in Angular Foundations"`.

**Optional experiment:** replace `[disabled]="isFull()"` with the plain attribute `disabled="false"` and save. The button is now *always* disabled. Without brackets, `"false"` is a string attribute, and the `disabled` attribute disables a button merely by being present. With brackets, Angular assigns the real value to the element's `disabled` property. Restore the binding.

---

## `effect()`: Reaching Outside the App

The star button marks the course as a favorite, and the choice survives a page reload:

```typescript
protected favorite = signal(localStorage.getItem('favorite-course') === 'true');

constructor() {
  effect(() => {
    localStorage.setItem('favorite-course', String(this.favorite()));
    console.log(`Saved favorite: ${this.favorite()}`);
  });
}
```

*An effect that saves the `favorite` signal to the browser's `localStorage` whenever it changes.*

An **effect** runs once when it's created and again whenever a signal it read changes. It's created in the constructor because, like `inject()`, it needs an injection context.

**Show it working:** the Console already shows `Saved favorite: false` from the effect's first run. Click **☆ Add to favorites**: the button becomes **★ Favorite** and the Console logs `Saved favorite: true`. Reload the page and the star is still filled in.

Effects are for reaching *outside* the application: storage, logging, a non-Angular library. They're easy to misuse for deriving values. An effect whose body sets another signal should almost always be a `computed()` instead, like `seatsLeft` above.

---

## The Enrollment Form

The last box uses the remaining binding tools.

### Two-Way Binding with `[(ngModel)]`

```html
<input [(ngModel)]="studentName" (keyup.enter)="submit()" />
<p>Enrolling: {{ studentName() }}</p>
```

*Part of `src/app/features/courses/enroll-form/enroll-form.html`. The name field is bound two ways to a signal.*

`[(ngModel)]="studentName"` keeps the field and the `studentName` signal in sync in both directions. It names the signal itself, without parentheses, because Angular needs the signal to write to. It's shorthand for `[ngModel]="studentName()"` plus `(ngModelChange)="studentName.set($event)"`. `ngModel` comes from Angular's forms package, so the component imports `FormsModule`:

```typescript
@Component({
  imports: [FormsModule],
  selector: 'app-enroll-form',
  // …
})
```

*`enroll-form.ts`. Without `FormsModule`, the template can't use `ngModel`.*

**Show it working:** type a name. The "Enrolling:" line updates on every keystroke, and the form's Enroll button enables once the name isn't blank.

**Optional experiment:** remove `FormsModule` from the `imports` array and save. The build fails with `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`. The binding is fine; the import is missing. Put it back.

### Key Modifiers

The same input has `(keyup.enter)="submit()"`. That's a **key modifier**: the binding fires only when the key released is Enter, with no key-code checks in our code. **Show it working:** type a name and press **Enter**. The confirmation appears below the button.

### A Template Reference Variable

```html
<input #promo />
<button (click)="applyPromo(promo.value)">Apply</button>
```

*`#promo` names the input element so the button's handler can read what was typed.*

```typescript
protected total = computed(() => this.tuition() * (1 - this.discount()));

protected applyPromo(code: string) {
  this.discount.set(code.trim().toUpperCase() === 'EARLY10' ? 0.1 : 0);
}
```

*Applying a promo code sets `discount`, and the computed `total` follows.*

`#promo` is a **template reference variable**: it points at the input element itself, usable anywhere in the same template. The button reads `promo.value` directly, with no signal or binding needed for the promo field. **Show it working:** type `early10`, click **Apply**, and the total drops from $1200 to $1080.

### `$event`

```html
<textarea (input)="onNoteInput($event)"></textarea>
<p>{{ note().length }} characters</p>
```

```typescript
protected onNoteInput(event: Event) {
  const textarea = event.target as HTMLTextAreaElement;
  this.note.set(textarea.value);
}
```

*Passing the DOM event to a handler, which reads the textarea's value into a signal.*

`$event` is the browser's event object. The cast is needed because TypeScript only knows `event.target` as a general `EventTarget`. This is the long way of doing what `[(ngModel)]` does for the name field. **Show it working:** type a note and watch the character count update.

---

## Change Detection Up Close

Every change on this page has followed the same path. Something tells Angular a component may have changed, Angular refreshes that component by re-evaluating its template's bindings, and wherever a result differs from what it rendered last time, it updates that one piece of DOM. A refresh is a **pass** of change detection. The component isn't re-created: its constructor doesn't run again, and its elements stay where they are.

**Show it working:** in the Elements panel, expand `<app-signal-countdown>` and watch its paragraph. Each second, only the text inside it flashes as it changes. The paragraph element itself, and everything around it, stays put.

This project, like every new Angular 22 project, is **zoneless**: nothing watches the browser in general. The Frozen Countdown showed two of the things that schedule a pass, and there are four in all:

- an event bound in a template fires, such as a `(click)`;
- a signal read by a template changes;
- a parent passes a component a new input value, which the Component Communication and Services unit covers;
- something marks a component for checking explicitly, as the `async` pipe from the HttpClient unit does.

Nothing else counts. That's why `PlainCountdown` freezes: its timer is none of the four.

### Signals Mark Exactly Their Readers

When a template reads a signal, the signal records that component as a dependent. When the signal changes, Angular marks **exactly those components** for refreshing. The work per change is proportional to what changed, not to the size of the app.

The countdown shows it. Every second `secondsLeft` changes, and only `SignalCountdown` reads it, so only `SignalCountdown` is refreshed. `CourseDetail` and `EnrollForm` sit on the same page, but nothing they read changed, so their bindings aren't re-evaluated.

### Watching It in Angular DevTools

**Angular DevTools** is a browser extension for Chrome and Firefox that adds an **Angular** tab to the dev tools.

- The **Components** view shows the live component tree. Select `CourseDetail` and we can see the current values of its signals, such as `seatsTaken` and `favorite`.
- The **Profiler** records change detection while we use the app. Each entry is one pass, listing the components it refreshed and how long each took.

**Try it:** with the extension installed, open the **Angular** tab, start a Profiler recording, let the countdown tick a few times, click **Enroll** in the course panel, and stop. The tick entries show `SignalCountdown` being refreshed; the click's entry shows `CourseDetail`. The Profiler is also the quickest way to investigate a slow screen: a component refreshed far more often than expected, or taking long each time, is usually doing work in a template binding that belongs in a `computed()`.

> **In older code:** applications depend on **Zone.js**, a library that patches browser APIs such as `setTimeout` and `addEventListener` so that Angular runs a pass after any asynchronous activity, registered with `provideZoneChangeDetection()`. In those apps, `PlainCountdown` would have counted down too, which is why older code often relies on plain properties where current code uses signals.

---

## Key Takeaways

- Angular refreshes a component when an event its template handles fires, or when a signal it displays changes. A plain property changed anywhere else leaves the screen stale, with no error.
- Signals are read by calling them, changed with `set()` and `update()`, and notify everything that reads them.
- `computed()` derives values that stay correct automatically; they're cached, read-only, and pure.
- `effect()` reaches outside the app, such as saving to `localStorage`. Deriving a value belongs in `computed()`.
- Interpolation, property, attribute, and event bindings move data one way; `[(ngModel)]` moves it both ways and needs `FormsModule`.
- Brackets make a binding an expression: `[disabled]="false"` enables a button, while `disabled="false"` disables it.
- Key modifiers like `(keyup.enter)` filter keyboard events, `#ref` variables reach elements directly, and `$event` carries the DOM event.
- Change detection refreshes components in passes, updating only the DOM that differs. In a zoneless app a pass comes from a template event, a signal change, a new input value, or an explicit mark, and signals mark exactly the components that read them.
