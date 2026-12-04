# Data Binding

A template is HTML plus connections to its component class. Those connections are **data binding**, and Angular has four kinds. The punctuation says which one we're looking at and which way data flows:

| Syntax | Name | Direction |
|---|---|---|
| `{{ value }}` | Interpolation | Class → template, as text |
| `[property]="value"` | Property binding | Class → template, as a value |
| `(event)="handler()"` | Event binding | Template → class |
| `[(property)]="value"` | Two-way binding | Both |

Square brackets mean data flowing in, parentheses mean events flowing out, and the combination (the "banana in a box") means both. In current Angular, the values we bind are usually signals, so templates read them with `()`.

---

## Interpolation

Double curly braces insert a value into the template as text:

```html
<h2>{{ title() }}</h2>
<p>{{ seatsLeft() }} of {{ capacity() }} seats left</p>
<p>Tuition with tax: {{ tuition() * 1.08 }}</p>
```

*Interpolation displaying signals and an expression. Each result is converted to text and inserted.*

The expression is evaluated against the component instance, so `this` is never written. Interpolation always produces text: a value of `'<b>bold</b>'` shows the literal characters, tags and all. That's deliberate; Angular escapes interpolated content, which is a real defense against injecting markup from untrusted data.

### What Template Expressions Can Do

Template expressions are a restricted subset of JavaScript, designed to read values rather than do work. Arithmetic, comparisons, `&&` and `||`, the ternary operator, property access, optional chaining (`course()?.title`), `??`, and method calls are all allowed. Not allowed:

- Assignment (`=`, `+=`, `++`), except in event bindings
- `new`
- Bitwise `|` and `&` (`|` means something else in templates, covered with pipes)
- Globals such as `window`, `document`, `console`, and `Math`; a template sees only its own component's members

Keep expressions simple. Logic in a template can't be tested or reused, and it re-runs whenever the component is checked. A `computed()` signal on the class is the right home for anything beyond simple arithmetic. If an expression needs a comment to explain it, it belongs in the class.

---

## Property Binding

Square brackets bind a value to a **DOM property** of an element:

```html
<img [src]="photoUrl()" [alt]="title()">
<button [disabled]="isFull()">Enroll</button>
```

*Property binding setting an image's source and description, and disabling a button whenever the course is full.*

The right side is an expression, just as in interpolation. The difference is the destination: interpolation writes text into the page, while property binding assigns a value to a property of the element object. Because `isFull()` is a signal, the button disables and re-enables itself whenever the seat count changes.

### Properties vs. Attributes

This distinction is the most useful thing in these notes:

```html
<button disabled="false">Enroll</button>     <!-- disabled! -->
<button [disabled]="false">Enroll</button>   <!-- enabled -->
```

*Without brackets the value is a literal string; with brackets it's an evaluated expression.*

Without brackets, the quoted text is a plain **HTML attribute**, and attributes are always strings. The `disabled` attribute disables a button merely by being present, so `disabled="false"` disables it. With brackets, Angular evaluates `false` as a real boolean and assigns it to the element's `disabled` **property**.

Attributes come from the markup and hold strings. Properties live on the element object in memory and hold real values: booleans, numbers, objects. The browser sets the initial properties from the attributes when it parses the page, and after that the two can diverge. Type into an `<input>` and its `value` property changes while its `value` attribute still holds the original. Angular binds to properties, which is why `[disabled]` takes a real boolean.

### Attribute Binding

A few attributes have no matching DOM property, such as ARIA attributes, `colspan`, and `data-*` attributes. For those, we bind to the attribute explicitly with the `attr.` prefix:

```html
<td [attr.colspan]="columnCount()">Total</td>
<button [attr.aria-label]="'Enroll in ' + title()">+</button>
```

*Attribute binding for attributes that have no DOM property.*

If `[colspan]="2"` fails with "Can't bind to 'colspan'", `[attr.colspan]` is the fix.

---

## Event Binding

Parentheses bind an **event** to a statement, usually a method call:

```html
<button (click)="enroll()">Enroll</button>
<input (blur)="validate()">
```

*Event bindings calling component methods when the button is clicked and when the input loses focus.*

```typescript
export class CourseCard {
  seatsTaken = signal(18);

  enroll() {
    this.seatsTaken.update(taken => taken + 1);
  }
}
```

*The handler updating a signal. Every binding that reads `seatsTaken`, or a computed signal built on it, updates.*

Any DOM event works, written without the `on` prefix: `click`, `input`, `change`, `focus`, `blur`, `keyup`, `submit`. Event bindings are also the one place assignment is allowed, as in `(click)="count = 0"`. Anything beyond a trivial statement belongs in a method.

### `$event`

The special variable `$event` carries the event object:

```html
<input (input)="onSearch($event)">
```

```typescript
onSearch(event: Event) {
  const input = event.target as HTMLInputElement;
  this.searchTerm.set(input.value);
}
```

*Passing the DOM event to a handler, which reads the typed text and stores it in a signal.*

For DOM events, `$event` is the browser's native event object. The cast on `event.target` is unavoidable: TypeScript types it as a general `EventTarget`, because the DOM API can't know which element fired the event. Two-way binding, below, avoids this ceremony for the common case of a text field.

### Key Modifiers

Angular can filter keyboard events for us:

```html
<input (keyup.enter)="search()">
<input (keyup.escape)="clearSearch()">
<input (keydown.control.s)="save()">
```

*Key event bindings that fire only for a specific key or combination, instead of checking key codes in the handler.*

---

## Two-Way Binding

Two-way binding keeps a form field and a value in sync in both directions. For form fields, it's `[(ngModel)]`, and it binds directly to a signal:

```html
<input [(ngModel)]="studentName">
<p>Enrolling: {{ studentName() }}</p>
```

```typescript
studentName = signal('');
```

*Two-way binding between a text input and a signal. Typing updates the signal, and setting the signal updates the input.*

Note that the binding names the signal itself (`studentName`, no parentheses), because Angular needs the signal to write to, not its current value.

There's no special two-way machinery; it's shorthand. `[(ngModel)]="studentName"` expands to a property binding in plus an event binding out:

```html
<input [ngModel]="studentName()" (ngModelChange)="studentName.set($event)">
```

*The expanded form of the two-way binding above.*

Any property paired with an event named `<property>Change` can be bound two-way this way. That includes our own components' properties, which we'll see in the Component Communication and Services unit.

### `FormsModule` Is Required

`ngModel` comes from Angular's forms package, so a component must import `FormsModule` to use it:

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-enroll-form',
  templateUrl: './enroll-form.html',
})
export class EnrollForm {
  studentName = signal('');
}
```

*Importing `FormsModule` so the template may use `[(ngModel)]`.*

Without the import, the build fails with `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`. The message reads like a typo in the binding, but the binding is fine: `<input>` really has no `ngModel` property, and without `FormsModule` Angular has nothing that provides one. As with any template error naming something that clearly exists, check `imports` first.

`[(ngModel)]` syncs one value and nothing more: no validation, no tracking whether a field was touched. For a search box or a single field, it's the right size; the Forms unit covers full forms.

---

## Template Reference Variables

A `#name` on an element creates a **template reference variable** pointing at that element, usable anywhere else in the same template:

```html
<input #promoCode placeholder="Promo code">
<button (click)="applyCode(promoCode.value)">Apply</button>
```

*A reference variable giving the button direct access to the input element, so the handler receives what was typed.*

The variable holds the actual DOM element, so its properties and methods are available directly. This is the lightest way to read a value without binding to it at all: no signal and no `$event`. Placed on a component's tag instead of a plain element, the variable refers to the component instance.

Reference variables are visible only inside the template that declares them; the component class can't see them. They suit one-off reads and imperative actions like focusing an input, not state the component needs to keep.

---

## Key Takeaways

- Four binding types, told apart by punctuation: `{{ }}` interpolation, `[x]` property in, `(x)` event out, `[(x)]` both.
- Interpolation inserts escaped text. Template expressions are a restricted subset of JavaScript; keep them simple and move real logic into `computed()` signals.
- Attributes are strings from markup; properties are live values on the element object. Angular binds to properties, which is why `[disabled]="false"` enables a button and `disabled="false"` disables it. Use `[attr.x]` for attributes with no property.
- Event bindings call methods that usually update signals. `$event` holds the DOM event; key modifiers like `(keyup.enter)` filter keyboard events.
- `[(ngModel)]` binds a form field to a signal both ways, expands to `[ngModel]` plus `(ngModelChange)`, and requires `FormsModule` in `imports`.
- `#ref` variables point at an element (or a component instance) within the same template, for one-off reads and imperative actions.
