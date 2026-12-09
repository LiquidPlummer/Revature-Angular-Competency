# Data Binding

This project is a small settings panel that holds two pieces of state, a username and a volume level. Every box on the page connects to that same state in a different way. Through it we'll explore the one-way bindings (interpolation, property, attribute, class, style and event binding), two-way binding built by hand, the `x`/`xChange` pattern behind `[( )]` on our own components with `input()`, `output()` and `model()`, and `[(ngModel)]` on form fields.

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

Open `http://localhost:4200`. We should see a "Settings" heading, a Preview box with a volume bar, and five boxes below it. Keep the browser's dev tools (**F12**) open on the **Console** as we go.

---

## Overview

**Data binding** connects a template to its component class, and the punctuation tells us which way data flows. `{{ }}` and `[ ]` carry values from the class into the view, `( )` carries events from the view back to the class, and `[( )]` does both. The last one isn't a separate mechanism: two-way binding is always a property binding in plus an event binding out. Angular gives the pairing a name, the `x`/`xChange` pattern, so that `[(x)]` can expand to both halves. That works on our own components, written with `input()` and `output()` or with `model()`, and on native form fields through `ngModel`. Every two-way binding on this page is the same idea under a different name.

All the state lives in the root component, as two signals:

```typescript
export class App {
  protected username = signal('ada');
  protected volume = signal(5);
  // …
}
```

*Part of `src/app/app.ts`. Each box on the page reads or writes these two signals.*

---

## Interpolation

The Preview box displays the state as text:

```html
<p>Signed in as <strong>{{ username() }}</strong></p>
<p [class.muted]="volume() === 0">Volume: {{ volume() * 10 }}%</p>
```

*Part of `src/app/app.html`. Two interpolations, one of them a calculation.*

**Interpolation** evaluates a template expression against the component and inserts the result as text. The expression can do simple work, such as `volume() * 10`, but it can't assign values, and anything more involved belongs in a `computed()` signal on the class.

The result is always text. Angular escapes it, so markup in the data is shown literally rather than rendered.

**Show it working:** in the **Username: two-way by hand** box, replace the name with `<b>hi</b>`. The Preview shows the tags as typed, not bold text. Click **Reset** to put things back.

---

## Property Binding

The buttons under the volume bar disable themselves when they have nothing to do:

```html
<button (click)="volume.set(0)" [disabled]="volume() === 0">Mute</button>
<button (click)="volume.set(10)" [disabled]="volume() === 10">Max</button>
```

*Part of `app.html`. Each button's `disabled` property follows the volume.*

**Property binding** assigns the result of an expression to a **DOM property** of the element: the live JavaScript object the browser builds from our markup. It doesn't set an **HTML attribute**. Attributes are strings written in markup, while properties hold real values such as booleans and numbers. `[disabled]="volume() === 0"` assigns a real `true` or `false` to the button's `disabled` property.

**Show it working:** click **Mute**. The Mute button disables itself, and clicking **Max** reverses it.

**Optional experiment:** replace `[disabled]="volume() === 0"` on the Mute button with the plain attribute `disabled="false"` and save. The button is now *always* disabled. Without brackets, `"false"` is just a string, and the `disabled` attribute disables a button merely by being present. Restore the binding.

---

## Attribute Binding

The volume bar describes itself to screen readers with ARIA attributes:

```html
<div
  class="meter"
  role="meter"
  aria-label="Volume"
  aria-valuemin="0"
  aria-valuemax="10"
  [attr.aria-valuenow]="volume()"
>
```

*Part of `app.html`. Most attributes are static; the current value is bound.*

**Attribute binding**, with the `attr.` prefix, sets the HTML attribute itself instead of a DOM property. We use it for attributes that have no matching property, such as `colspan` and `data-*` attributes, and it's the established way to bind ARIA attributes like this one. Screen readers announce the bar's current value from `aria-valuenow`, so that attribute has to follow the signal.

**Show it working:** in the Elements panel, select the `<div class="meter">` element. Click **Max** and watch `aria-valuenow` change from `5` to `10` in the markup.

---

## Class and Style Binding

Two more bindings make the Preview box react visually:

```html
<p [class.muted]="volume() === 0">Volume: {{ volume() * 10 }}%</p>
…
<div class="fill" [style.width.%]="volume() * 10"></div>
```

*Part of `app.html`. A class that turns on at zero volume, and an inline width that tracks the volume.*

- **Class binding**, `[class.muted]`, adds the `muted` class when the expression is truthy and removes it when it's falsy. The element's other classes are left alone.
- **Style binding**, `[style.width.%]`, sets one inline style. The `.%` suffix supplies the unit, so a volume of 5 becomes `width: 50%`.

**Show it working:** click **Mute**. The bar empties and the volume line turns gray with a strikethrough. Click **Max** and the bar fills. In the Elements panel, the inner `<div class="fill">` shows `style="width: 100%;"`.

---

## Event Binding

Every binding so far carries data into the view. **Event binding** carries it the other way. The buttons above already use it:

```html
<button (click)="volume.set(0)" [disabled]="volume() === 0">Mute</button>
<button (click)="reset()">Reset</button>
```

*Part of `app.html`. Event bindings run a statement when the event fires.*

```typescript
protected reset() {
  this.username.set('ada');
  this.volume.set(5);
}
```

*`reset()` in `app.ts`, setting both signals back to their defaults.*

The right side is a **statement**, run each time the event fires. It can be a short call like `volume.set(0)`, but anything beyond a single call belongs in a method like `reset()`.

### `$event`

The **Username: event binding only** box sends what we type to the class:

```html
<input (input)="onNameInput($event)" />
```

```typescript
protected onNameInput(event: Event) {
  console.log('$event:', event);
  const input = event.target as HTMLInputElement;
  this.username.set(input.value);
}
```

*The field and its handler. `$event` is the browser's event object, and the handler reads the field's text from it.*

For a DOM event, `$event` is the event object the browser creates. The cast on `event.target` is needed because TypeScript only knows it as a general `EventTarget`.

**Show it working:** type `grace` into the field. The Preview follows every keystroke, and each one logs an `InputEvent` to the Console. Expand one and find `target`, the input element, whose `value` holds the text so far.

Now click **Reset**. The Preview goes back to "ada", but the field still says `grace`. This field only sends data *out*; nothing ever sends the signal's value back *in*. That's the gap two-way binding closes.

---

## Two-Way Binding by Hand

The **Username: two-way by hand** box is the same field with one binding added:

```html
<input [value]="username()" (input)="onNameInput($event)" />
```

*Part of `app.html`. A property binding in and an event binding out, on the same element.*

`[value]` writes the signal into the field, and `(input)` writes the field into the signal. Together they keep the two in sync in both directions. That's all **two-way binding** is: a property binding plus an event binding. Every other two-way syntax on this page is shorthand for this.

**Show it working:** type in this field and the Preview follows, as before. Click **Reset** and this field also goes back to `ada`, while the event-only field above it still doesn't.

---

## The `x`/`xChange` Pattern

The **Volume: input() and output()** box holds a child component, `VolumeControl`, with a slider. It doesn't own the volume; the parent does. So it takes the value in through an input and reports changes through an output:

```typescript
export class VolumeControl {
  volume = input(0);
  volumeChange = output<number>();

  protected onSliderInput(event: Event) {
    const slider = event.target as HTMLInputElement;
    this.volumeChange.emit(Number(slider.value));
  }
}
```

```html
<input type="range" min="0" max="10" [value]="volume()" (input)="onSliderInput($event)" />
```

*`src/app/volume-control/volume-control.ts` and part of its template. An input named `volume`, an output named `volumeChange`, and a slider bound to them by hand.*

The parent binds to it with the "banana in a box":

```html
<app-volume-control [(volume)]="volume" />
```

*Part of `app.html`. Two-way binding between the parent's `volume` signal and the child.*

`[(volume)]` works because the child follows a naming rule. Angular expands `[(x)]` into a property binding to the input `x` and an event binding to the output `xChange`:

```html
<app-volume-control [volume]="volume()" (volumeChange)="volume.set($event)" />
```

*What `[(volume)]="volume"` expands to: the hand-built two-way binding from the previous section, aimed at a component instead of an input element.*

The two-way binding names the signal itself, `volume` with no parentheses, because Angular needs the signal to write the emitted value into. For an output, `$event` is whatever the child passed to `emit()`, here a number.

**Show it working:** drag the slider. The Preview's percentage and bar follow, and so does the stepper box below. Click **Mute** and the slider jumps to 0: data flows into the child as well as out.

**Optional experiment:** in `volume-control.ts`, rename `volumeChange` to `volumeChanged` (in both places) and save. The build fails with `NG8007: The property and event halves of the two-way binding 'volume' are not bound to the same target`. Without an output named exactly `volumeChange`, `[(volume)]` has no event half. Rename it back.

**Optional experiment:** in `app.html`, replace the `[(volume)]` line with the expanded form above and save. The slider works exactly as before. Undo the change.

> **In older code:** inputs and outputs are declared with the `@Input()` and `@Output()` decorators, with an `EventEmitter` for the output, and they're plain properties rather than signals:
>
> ```typescript
> export class VolumeControl {
>   @Input() volume = 0;
>   @Output() volumeChange = new EventEmitter<number>();
>
>   onSliderInput(event: Event) {
>     this.volumeChange.emit(Number((event.target as HTMLInputElement).value));
>   }
> }
> ```
>
> The `x`/`xChange` rule is the same, so the parent still writes `[(volume)]="volume"`. There, `volume` is usually a plain property too, and the binding expands to `[volume]="volume" (volumeChange)="volume = $event"`. The child reads its input without parentheses, as `{{ volume }}`.

---

## `model()`

Writing an input and a matching output by hand is common enough that Angular has a shortcut. The **Volume: model()** box holds `VolumeStepper`:

```typescript
export class VolumeStepper {
  volume = model(0);
}
```

```html
<button (click)="volume.set(volume() - 1)" [disabled]="volume() === 0">−</button>
<span>{{ volume() }}</span>
<button (click)="volume.set(volume() + 1)" [disabled]="volume() === 10">+</button>
```

*`src/app/volume-stepper/volume-stepper.ts` and its template. A single `model()` replaces the input and output pair.*

```html
<app-volume-stepper [(volume)]="volume" />
```

*The parent binds it exactly as it binds `VolumeControl`.*

A **model input** creates an input named `volume` *and* an output named `volumeChange`. It's the same contract as `VolumeControl`, so the parent can't tell the two apart. The difference is inside the child: a model is a writable signal, so the child calls `volume.set()` directly instead of emitting, and the new value flows both into its own template and out to the parent.

**Show it working:** click **+** and **−**. The slider above, the Preview and the stepper all move together. All three read the same signal in the parent.

**Optional experiment:** change the parent's binding to `[(volume)]="volume()"` and save. The build fails with `NG5002: Unsupported expression in a two-way binding`. A two-way binding needs something it can write to, and `volume()` is only the current value. Restore it.

`model()` is a deliberate exception to "data flows down, events flow up". Reserve it for components whose whole job is editing one value, such as a stepper, a toggle or a rating.

---

## `[(ngModel)]`

The last box binds a native text field two ways with one attribute:

```html
<input [(ngModel)]="username" (ngModelChange)="onUsernameTyped($event)" />
```

*Part of `app.html`. `ngModel` binds the field to the `username` signal; the extra `(ngModelChange)` binding is covered below.*

An `<input>` has no `username` property or `usernameChange` event, so `[(username)]` can't work on it. `ngModel` is a directive from Angular's forms package that supplies both halves for form fields. It applies the `x`/`xChange` pattern once more:

```html
<input [ngModel]="username()" (ngModelChange)="username.set($event)" />
```

*What `[(ngModel)]="username"` expands to.*

Unlike our hand-built version, `ngModel` handles the details per kind of control: text fields, checkboxes, selects and radio buttons each read and write their value differently, and `$event` arrives as the value itself rather than a DOM event to unpack. The component has to import `FormsModule` to use it:

```typescript
@Component({
  imports: [FormsModule, VolumeControl, VolumeStepper],
  selector: 'app-root',
  // …
})
```

*Part of `app.ts`. Without `FormsModule`, the template can't use `ngModel`.*

**Show it working:** type in the ngModel field. The Preview and the hand-built field follow, and typing in the hand-built field updates this one.

**Optional experiment:** remove `FormsModule` from `imports` and save. The build fails with `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`. The binding is fine; the import is missing. Put it back.

### `(ngModelChange)` for Side Effects

Because `ngModelChange` is an ordinary output, we can bind it on its own as well, alongside `[(ngModel)]`, to do something extra when the user changes the field:

```typescript
protected onUsernameTyped(name: string) {
  this.typedChanges.update((count) => count + 1);
  console.log(`ngModelChange: "${name}"`);
}
```

*The handler counts edits and logs the new value. `$event` is the field's new text.*

`ngModelChange` fires only when the *user* changes the field, not when the signal is set from code. That makes it the right place for reactions to user input, such as tracking unsaved changes.

**Show it working:** type a few characters in the ngModel field. The count goes up once per keystroke and the Console logs each value. Now click **Reset**: the field changes to `ada`, but the count stays put. Typing in the other username fields doesn't count either.

---

## Key Takeaways

- `{{ }}` inserts escaped text. `[property]` assigns a value to a DOM property, `[attr.x]` sets an HTML attribute, and `[class.x]` and `[style.x]` toggle a class and set an inline style.
- `(event)` runs a statement when an event fires. `$event` is the DOM event for native events and the emitted value for outputs.
- Two-way binding is a property binding plus an event binding: `[value]="x()"` and `(input)="…"` on the same element.
- `[(x)]="sig"` is shorthand for `[x]="sig()" (xChange)="sig.set($event)"`. It needs an input named `x` and an output named exactly `xChange`, and it binds the signal itself, without parentheses.
- `model()` declares that input and output pair in one line, and lets the child write the value directly. Use it only for components that edit a single value.
- `[(ngModel)]` is the same pattern for native form fields and needs `FormsModule`. Bind `(ngModelChange)` separately to react to user edits.
- Older code declares the pair with `@Input()` and `@Output()` plus `EventEmitter`. The `x`/`xChange` rule is the same.
