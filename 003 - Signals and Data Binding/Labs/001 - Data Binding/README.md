# Data Binding

In this lab we'll take a course card that only displays static text and make it interactive, with all of its state held in **signals**. We'll cover `signal()`, `set()` and `update()`, `computed()`, interpolation, property binding, event binding with `$event`, two-way binding with `[(ngModel)]` and `FormsModule`, and a template reference variable.

By the end, the card lets us pick a number of seats, shows a running total, takes a student name and a promo code, and reserves seats against the number left.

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

The page shows a **Course Catalog** heading and one course card:

```
Angular Foundations
Taught by Dana Reyes
Tuition: $1200 per seat
Seats left: 7
```

The card is a `CourseCard` component, already generated and nested inside `App`. All of our work happens in two of its files:

- `src/app/course-card/course-card.ts`, the component class. It's empty.
- `src/app/course-card/course-card.html`, its template. Everything on the card is typed straight into the HTML.

## Guided Walkthrough

### Step 1: Move the Course Data into Signals

The card's values are hardcoded in the template, so nothing can ever change them. We'll move them into the class as signals. In `course-card.ts`, add `signal` to the import and give the class four properties:

```ts
import { Component, signal } from '@angular/core';
```

```ts
export class CourseCard {
  protected title = signal('Angular Foundations');
  protected instructor = signal('Dana Reyes');
  protected tuition = signal(1200);
  protected seatsLeft = signal(7);
}
```

*Four signals holding the course's data. `signal()` takes the starting value.*

`protected` means the template can use these properties but code outside the component can't. That's the usual choice for state that only the component's own template reads.

Now replace the hardcoded text in `course-card.html` with interpolation:

```html
<h2>{{ title() }}</h2>
<p>Taught by {{ instructor() }}</p>
<p>Tuition: ${{ tuition() }} per seat</p>
<p>Seats left: {{ seatsLeft() }}</p>
```

*Reading each signal by calling it. The `$` before `{{` is just a dollar sign in the text.*

**What to observe:** the card looks exactly the same. That's the point. The values now come from the class, and because they're signals, Angular will update the card whenever one of them changes.

Try removing the parentheses from `{{ seatsLeft() }}` and saving. The card shows something like `[Signal (seatsLeft): 7]` and the terminal warns `NG8109: seatsLeft is a function and should be invoked`. A signal is a function, and reading it means calling it. Put the parentheses back.

### Step 2: Change the Seat Count with Event Binding

Next we'll let the user choose how many seats to reserve. Add a fifth signal to the class:

```ts
protected seatCount = signal(1);
```

*How many seats the user wants, starting at one.*

Add two methods below the properties:

```ts
protected addSeat() {
  this.seatCount.update((count) => count + 1);
}

protected removeSeat() {
  this.seatCount.update((count) => count - 1);
}
```

*`update()` takes a function that receives the current value and returns the new one.*

We use `update()` rather than `set()` because the new value depends on the current one. `set()` is for when we already know the whole new value.

In `course-card.html`, add a row of controls below the "Seats left" paragraph:

```html
<p>
  <button (click)="removeSeat()">-</button>
  {{ seatCount() }} seat(s)
  <button (click)="addSeat()">+</button>
</p>
```

*Two event bindings. The parentheses around `click` mean "when this event fires, run this statement."*

**What to observe:** clicking **+** and **-** changes the number between the buttons. We never told Angular to redraw anything. Changing the signal is enough.

### Step 3: Stop at One Seat with Property Binding

Click **-** a few times and the count goes to 0, then negative. We'll disable the button when there's only one seat left to remove. Change the **-** button to:

```html
<button (click)="removeSeat()" [disabled]="seatCount() === 1">-</button>
```

*A property binding. The square brackets mean "evaluate this expression and assign the result to the element's `disabled` property."*

**What to observe:** the **-** button starts out disabled. Click **+** and it enables; click **-** back to 1 and it disables again.

The brackets matter. Without them, `disabled="seatCount() === 1"` would be a plain HTML attribute containing that text, and a `disabled` attribute disables a button just by being present, whatever its value.

### Step 4: Derive the Total with `computed()`

The total price is seat count times tuition. We could recalculate it in each method that changes either value, but then every new method would have to remember to do it. Instead we'll describe the relationship once. Add `computed` to the import:

```ts
import { Component, computed, signal } from '@angular/core';
```

Then add a computed signal to the class:

```ts
protected total = computed(() => this.seatCount() * this.tuition());
```

*A computed signal: a value derived from other signals, recalculated whenever one of them changes.*

And display it below the seat controls in `course-card.html`:

```html
<p>Total: ${{ total() }}</p>
```

*A computed signal is read just like any other signal.*

**What to observe:** the total starts at $1200 and changes with every click of **+** or **-**: $2400 for two seats, $3600 for three. Nothing in `addSeat()` or `removeSeat()` mentions the total. `total` reads `seatCount` and `tuition`, so Angular knows to recalculate it when either one changes.

A computed signal is read-only. Try adding `this.total.set(0);` inside `addSeat()`: the editor and the build both reject it, because `total` has no `set()` method. Remove the line.

### Step 5: Reserve Seats

Now we'll make the reservation actually take seats away. Add a method to the class:

```ts
protected reserve() {
  this.seatsLeft.update((left) => left - this.seatCount());
  this.seatCount.set(1);
}
```

*Subtracting the chosen seats from `seatsLeft`, then resetting the count with `set()`, since the new value doesn't depend on the old one.*

Add a **Reserve** button below the total in `course-card.html`. It should be disabled when the user asks for more seats than are left:

```html
<button (click)="reserve()" [disabled]="seatCount() > seatsLeft()">Reserve</button>
```

*An event binding and a property binding on the same element. The `[disabled]` expression compares two signals.*

**What to observe:**

- Choose 2 seats and click **Reserve**. "Seats left" drops from 7 to 5, the count goes back to 1, and the total goes back to $1200.
- Click **+** until the count passes 5. At 6 seats, **Reserve** disables itself; click **-** and it enables again.

### Step 6: Take a Student Name, the Long Way

We'll add a field for the student's name. First we'll wire it up by hand, so we can see what two-way binding does for us in the next step. Add a signal for the name:

```ts
protected studentName = signal('');
```

And a method that copies what was typed into it:

```ts
protected onNameInput(event: Event) {
  const input = event.target as HTMLInputElement;
  this.studentName.set(input.value);
}
```

*An event handler that receives the browser's event object and reads the input's current text from it.*

`event.target` is the element the event happened on. TypeScript only knows it as a general `EventTarget`, so we tell it this one is an `HTMLInputElement` before reading `.value`.

Below the **Reserve** button in `course-card.html`, add the field and a line that echoes it:

```html
<p>
  <label>Your name <input [value]="studentName()" (input)="onNameInput($event)" /></label>
</p>
<p>Reserving for: {{ studentName() }}</p>
```

*A property binding pushes the signal into the field; an event binding pushes each keystroke back into the signal.*

`$event` is a name Angular provides inside an event binding: it's the DOM event object, here an `input` event fired on every keystroke.

**What to observe:** type a name and the "Reserving for:" line updates on every keystroke. That's a full round trip: `[value]` carries data from the class into the field, and `(input)` carries it back.

### Step 7: Replace It with `[(ngModel)]`

Binding a value in and listening for changes out is so common that Angular has one syntax for both: `[(ngModel)]`, brackets and parentheses together. `ngModel` comes from Angular's forms package, so the component has to import `FormsModule`. In `course-card.ts`:

```ts
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-course-card',
  styleUrl: './course-card.css',
  templateUrl: './course-card.html',
})
```

*Importing `FormsModule` and adding it to the component's `imports` array so the template can use `ngModel`.*

Now replace the input in `course-card.html`:

```html
<label>Your name <input [(ngModel)]="studentName" /></label>
```

*Two-way binding to the `studentName` signal. It names the signal itself, without parentheses, because Angular needs the signal in order to write to it.*

Delete the `onNameInput()` method from the class. Nothing uses it any more.

**What to observe:** the field behaves exactly as it did in Step 6. Type a name and "Reserving for:" follows every keystroke. One binding now does the job of two.

If the build fails with `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`, `FormsModule` is missing from the `imports` array.

### Step 8: Apply a Promo Code with a Template Reference Variable

Last, a promo code field. This time we don't need a signal that tracks the field as the user types. We only need its value at the moment they click **Apply**. A **template reference variable** gives us that. Add a discount signal to the class, and include it in `total`:

```ts
protected discount = signal(0);
protected total = computed(() => this.seatCount() * this.tuition() * (1 - this.discount()));
```

*A discount of 0 means full price; 0.1 means 10% off. The computed total now depends on three signals.*

Add a method that checks the code:

```ts
protected applyPromo(code: string) {
  this.discount.set(code.trim().toUpperCase() === 'EARLY10' ? 0.1 : 0);
}
```

*Setting the discount to 10% for the code `EARLY10`, and back to none for anything else.*

Then add the field and button below the name line in `course-card.html`:

```html
<p>
  <label>Promo code <input #promo /></label>
  <button (click)="applyPromo(promo.value)">Apply</button>
</p>
```

*`#promo` names the input element, so the button's event binding can read its value directly.*

`#promo` creates a template reference variable pointing at the `<input>` element itself. Anywhere else in the same template, `promo` refers to that element, so `promo.value` is whatever is in the field right now.

**What to observe:**

- Type `early10` in the promo field. The total doesn't change yet, because nothing is bound to the field.
- Click **Apply**. The total drops from $1200 to $1080. Add a seat and it reads $2160.
- Change the code to anything else and click **Apply**. The total goes back to full price.

Our finished class holds all of the card's state in signals, and every value on the screen is either one of those signals or computed from them.

## Optional Exercises

These are optional extra practice using the same ideas, without step-by-step instructions. Skipping them doesn't leave anything in the lab unfinished.

### Exercise 1: A Waitlist

Add a **Join waitlist** button that adds the current student name to a waitlist. Keep the names in a signal holding an array of strings, show them on the card as one comma-separated line (an array's `join(', ')` method helps), and show how many people are waiting using a `computed()` signal.

Test it by adding two or three names. If the names appear but the count stays at 0, think about how a signal decides whether its value has changed, and what happens to the array's reference when we add to it in place.

### Exercise 2: Two-Way Binding, Written Out

`[(ngModel)]="studentName"` is shorthand for a property binding to `ngModel` plus an event binding to `ngModelChange`. Rewrite the name field using those two bindings explicitly, with no `[( )]` syntax and no new method in the class. The field should behave exactly as it did before.

### Exercise 3: Clear the Form

Add a **Clear** button that empties the student name, resets the seat count to 1, and removes any discount, by setting signals only, without touching any element directly. Then watch the two fields as you click it. The name field empties but the promo field keeps its text. Work out why the two fields behave differently.
