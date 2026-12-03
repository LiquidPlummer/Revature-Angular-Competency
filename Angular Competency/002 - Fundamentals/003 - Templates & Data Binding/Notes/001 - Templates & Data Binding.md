# Templates & Data Binding

A **template** is HTML with additions that connect it to its component class. **Data binding** is the name for those connections. Angular has four binding syntaxes, and the punctuation tells us which one we're looking at and which direction data flows.

| Syntax | Name | Direction |
|---|---|---|
| `{{ value }}` | Interpolation | Class → template (as text) |
| `[property]="value"` | Property binding | Class → template (as a value) |
| `(event)="handler()"` | Event binding | Template → class |
| `[(prop)]="value"` | Two-way binding | Both |

Learn the punctuation and the rest follows. Square brackets mean data flowing in, parentheses mean events flowing out, and the combination — the "banana in a box" — means both.

---

## Interpolation

Double curly braces insert a value into the template as text:

```html
<h1>{{ title }}</h1>
<p>Price: {{ price }}</p>
<p>Total: {{ price * quantity }}</p>
<p>{{ user.firstName }} {{ user.lastName }}</p>
```

*Interpolation evaluating a property, an expression, and nested property access — each result is inserted as text.*

The expression is evaluated against the component instance, so `this` is implicit and never written. Whatever the expression produces is converted to a string and inserted. Objects render as `[object Object]`, which is a common source of confusion — use the `json` pipe when inspecting one.

Interpolation always produces text. Returning `'<b>bold</b>'` renders the literal characters, tags and all. This is deliberate: Angular escapes interpolated content, which is a meaningful defense against injecting markup from untrusted data.

### What Expressions Are Legal

Template expressions are a restricted subset of JavaScript. They're designed to read values, not to do work.

**Allowed:**

```html
{{ price * 1.08 }}                        <!-- arithmetic -->
{{ isActive ? 'Yes' : 'No' }}             <!-- ternary -->
{{ name.toUpperCase() }}                  <!-- method calls -->
{{ items.length }}                        <!-- property access -->
{{ user?.address?.city }}                 <!-- optional chaining -->
{{ nickname ?? 'Anonymous' }}             <!-- nullish coalescing -->
{{ count > 0 && isVisible }}              <!-- comparison and logic -->
```

*The expression forms templates support — enough to read and format data.*

**Not allowed:**

- Assignment (`=`, `+=`, `++`) — except in event bindings
- `new`
- Chained statements with `;` or `,`
- Bitwise `|` and `&` (`|` means "pipe" in a template)
- Global references — `window`, `document`, `console`, `Math` are all invisible to templates

That last restriction catches people. `{{ Math.round(price) }}` fails, because a template can only see its own component's members. To use `Math`, expose it on the class or, better, do the rounding in a method or with a pipe.

### Keep Expressions Simple

Two reasons, and both matter.

**They run constantly.** A template expression is re-evaluated on every change detection cycle. A comparison is free. `{{ items.filter(i => i.active).length }}` is not, and it also allocates a new array every cycle.

**They aren't testable or reusable.** Logic in a template can't be unit tested and can't be shared. A method on the class — or a `computed()` signal — can be both.

The working rule: templates should *read* values, not *compute* them. If an expression needs a comment to explain it, it belongs in the class.

---

## Property Binding

Square brackets bind a value to a **DOM property**:

```html
<img [src]="imageUrl" [alt]="productName">
<button [disabled]="!isValid">Submit</button>
<input [value]="username">
<app-product-card [product]="selectedProduct"></app-product-card>
```

*Property binding passing values from the class to element properties and to a child component input.*

The right side is an expression evaluated against the component, exactly like interpolation. The difference is the destination: interpolation writes text into the document, while property binding assigns to a property of the element object.

### Property Binding vs. Plain Attributes

This distinction is the single most useful thing in these notes, so it's worth being precise.

```html
<img src="logo.png">              <!-- attribute: the literal string "logo.png" -->
<img src="{{ imageUrl }}">        <!-- attribute with interpolation: works, string only -->
<img [src]="imageUrl">            <!-- property binding: the value of imageUrl -->
<img [src]="'logo.png'">          <!-- property binding to a string literal -->
```

*Four ways to set an image source — quoting and brackets determine whether the value is a literal string or an evaluated expression.*

Without brackets, the quoted text is a literal string. With brackets, it's an expression. So `[disabled]="false"` disables nothing (the boolean `false`), while `disabled="false"` disables the button — because HTML attributes are strings, and the non-empty string `"false"` is truthy. This bites everyone once.

The deeper point: **HTML attributes and DOM properties are different things.** Attributes come from the markup and are strings. Properties live on the element object in memory and hold real values — booleans, numbers, objects. The browser sets initial properties from attributes when it parses the page, and after that they can diverge. Type into an `<input>` and its `value` *property* changes while its `value` *attribute* still holds the original.

Angular binds to properties, which is why `[disabled]` takes a real boolean and `[product]` can pass an entire object to a child component. An attribute could never do that — objects don't survive being stringified.

### Attribute Binding

Some things have no corresponding DOM property — ARIA attributes, `colspan`, `data-*`. For those, bind explicitly to the attribute:

```html
<td [attr.colspan]="columnCount">Total</td>
<button [attr.aria-label]="describeAction()">×</button>
```

*Attribute binding with the `attr.` prefix, for attributes that have no matching DOM property.*

If `[colspan]="2"` throws "Can't bind to 'colspan'", `[attr.colspan]` is the fix.

### Class and Style Bindings

Special forms for the two most common cases:

```html
<div [class.active]="isSelected">…</div>
<div [class.error]="hasError">…</div>
<div [style.color]="textColor">…</div>
<div [style.width.px]="barWidth">…</div>
```

*Conditional class and style bindings — `[class.name]` toggles a single class, and `[style.prop.unit]` sets a style with its unit appended.*

`[class.active]` adds the class when the expression is truthy and removes it otherwise, leaving other classes alone. The `.px` suffix appends the unit, so `barWidth = 200` produces `width: 200px`.

---

## Event Binding

Parentheses bind a template expression to an **event**:

```html
<button (click)="save()">Save</button>
<input (input)="onType()" (blur)="validate()">
<form (submit)="onSubmit()">…</form>
<app-product-card (selected)="onSelected()"></app-product-card>
```

*Event bindings connecting DOM events and a child component's custom event to methods on the component class.*

Any DOM event works, without the `on` prefix: `click`, `input`, `change`, `focus`, `blur`, `keyup`, `submit`, `mouseenter`. Custom events emitted by child components use the same syntax, which is deliberate — from the parent's side there's no difference.

Event bindings are the one place assignment is allowed:

```html
<button (click)="isOpen = !isOpen">Toggle</button>
```

*An event binding assigning directly to a component property — permitted here, unlike in other binding types.*

Fine for something this small. Anything with real logic belongs in a method.

### `$event`

The special variable `$event` carries the event payload:

```html
<input (input)="onInput($event)">
<button (click)="onClick($event)">Click</button>
<app-child (valueChanged)="handle($event)"></app-child>
```

*Passing the event object to a handler — `$event` holds the DOM event, or for a custom event, whatever the child emitted.*

```typescript
onInput(event: Event) {
  const input = event.target as HTMLInputElement;
  console.log(input.value);
}
```

*Reading the typed value from a DOM input event — the cast is required because `event.target` is typed as the general `EventTarget`.*

What `$event` contains depends on the source. For DOM events it's the native event object. For a custom event from a child component, it's exactly the value the child emitted — a string, an object, whatever was passed.

The cast on `event.target` is unavoidable and mildly annoying. TypeScript types it as `EventTarget | null` because the DOM API can't know which element fired. Two-way binding, next, avoids the ceremony for the common case.

### Key Modifiers

Angular can filter keyboard events for us:

```html
<input (keyup.enter)="search()">
<input (keyup.escape)="cancel()">
<input (keydown.control.s)="save()">
```

*Key event bindings that fire only for specific keys or combinations, replacing manual key-code checks in the handler.*

---

## Two-Way Binding

`[(ngModel)]` — the **banana in a box** — combines property and event binding into one:

```html
<input [(ngModel)]="username">
<p>Hello, {{ username }}</p>
```

*Two-way binding on a text input — typing updates the property, and changing the property updates the input.*

The syntax is a visual mnemonic: the parentheses (the banana) sit inside the brackets (the box). Bracket outside, paren inside — `[(...)]`.

It's genuinely shorthand. This:

```html
<input [(ngModel)]="username">
```

*The two-way binding shorthand as we normally write it.*

is exactly equivalent to:

```html
<input [ngModel]="username" (ngModelChange)="username = $event">
```

*The expanded form of two-way binding — a property binding in, an event binding out, wired to the same property.*

There's no special two-way machinery. Angular expands `[(x)]="y"` into `[x]="y"` plus `(xChange)="y = $event"`. Any property paired with an event named `propertyChange` can be bound two-way — including our own component inputs, which we'll see with `model()` in the Signals notes.

### `FormsModule` Is Required

`ngModel` is a directive from `@angular/forms`, and like any directive it must be imported:

```typescript
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html'
})
export class Login {
  username = '';
}
```

*Importing `FormsModule` so the template may use `[(ngModel)]` — without this, the binding fails.*

Omit it and the error is:

```
Can't bind to 'ngModel' since it isn't a known property of 'input'.
```

*The error when `FormsModule` is missing — it reads like a typo in the binding, but the binding is correct and the import is absent.*

Worth internalizing, because it's the most-searched Angular error there is. Angular is telling us `<input>` has no `ngModel` property — true, it doesn't. `ngModel` comes from a directive, and without the import Angular has no directive to apply, so it falls back to treating it as a plain property. The binding syntax was never the problem.

### When to Use It

`[(ngModel)]` is convenient and limited. It syncs one value and nothing more — no validation, no tracking whether a field was touched, no submit gating. For a search box or a single filter input, it's the right size. For an actual form, the form systems in the Forms notes do considerably more.

---

## Template Reference Variables

A `#name` on an element creates a **template reference variable** pointing at that element, usable anywhere in the same template:

```html
<input #searchBox placeholder="Search…">
<button (click)="search(searchBox.value)">Go</button>

<video #player src="clip.mp4"></video>
<button (click)="player.play()">Play</button>
```

*Template reference variables giving other parts of the template direct access to an element — here reading an input's value and calling a method on a video element.*

The variable holds the actual DOM element, so its properties and methods are available directly. This is the lightest way to read a value without binding to a property at all.

On an Angular component, the variable refers to the **component instance** rather than the element:

```html
<app-product-card #card></app-product-card>
<button (click)="card.expand()">Expand</button>
```

*A reference variable on a component tag, giving the template access to the child component instance and its public methods.*

Useful, and easy to overuse. Reaching into a child from a parent's template couples them tightly. Inputs and outputs are the better default; reference variables suit genuinely imperative actions like focusing an input or playing media.

### Scope

A reference variable is visible only within the template that declares it, and only within the same structural block. A variable declared inside an `@if` isn't reachable outside it. The component class also can't see them directly — that requires `viewChild()`, which is beyond these notes.

---

## Key Takeaways

- Four binding types, distinguished by punctuation: `{{ }}` interpolation, `[x]` property in, `(x)` event out, `[(x)]` both.
- Interpolation inserts escaped text. Objects render as `[object Object]`; use the `json` pipe to inspect them.
- Template expressions are a restricted JavaScript subset with no access to globals like `Math` or `window`, no assignment (outside event bindings), and no `new`.
- Expressions re-run on every change detection cycle. Templates should read values, not compute them.
- Attributes are strings from markup; properties are live values on the element object. Angular binds to properties, which is why `[disabled]="false"` works and `disabled="false"` does the opposite.
- Use `[attr.x]` for attributes with no DOM property, and `[class.x]` / `[style.x]` for conditional classes and styles.
- `$event` holds the DOM event, or whatever a child component emitted. Casting `event.target` is required for typed access.
- `[(ngModel)]` expands to `[ngModel]` plus `(ngModelChange)` — there's no special two-way mechanism.
- `[(ngModel)]` requires `FormsModule` in `imports`. The resulting error names the binding, but the fix is the import.
- `#ref` variables point at the DOM element, or at the component instance on a component tag. Handy for imperative actions; a poor substitute for inputs and outputs.
