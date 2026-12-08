# Answer Key: Signals and Data Binding

## 001 - How Angular Updates the Screen

**Q1:** Without a framework, why does keeping the screen in agreement with our data get harder as an app grows?

**A:** The truth lives in **two places**: our variables and the DOM. Changing a variable doesn't change the screen, so every code path that changes a value must also update every element that displays it. Each new place a value appears adds an update line to every code path that changes it, so the work grows faster than the app.

```javascript
count = count + 1;                                          // updates the data
document.getElementById('count').textContent = count;       // updates the screen
```

Discussion point: the failure mode is silent. Forget the second line and the variable is right while the screen is stale, and the browser reports nothing. That's the same symptom Angular developers meet later in a different form.

---

**Q2:** Angular templates are declarative. What work does that move out of our code and into the framework?

**A:** In **imperative** UI we say *how* to change the screen, step by step: find the element, set its text. In **declarative** UI the template says *what* the screen shows for any state, as in `<p>{{ count }}</p>`, and our code only changes data. Keeping the DOM matching the data becomes the framework's job, through **change detection**.

---

**Q3:** When we say a component "re-rendered," what actually happens to its DOM and its class instance?

**A:** Angular re-evaluates the component's bindings, compares each result with what it rendered last time, and updates only the individual pieces of DOM that differ: one text node, one attribute. The page isn't rebuilt and the component isn't re-created. The **instance persists** and its constructor doesn't run again.

Discussion point: the mistaken picture (the component is torn down and rebuilt) leads people to expect state to reset or constructors to re-run. Neither happens.

---

**Q4:** Why doesn't Angular simply watch every property in the app for changes, and what does it rely on instead to know a component needs refreshing?

**A:** Watching every variable would be far too expensive. Instead, Angular refreshes a component only when it has a reason to believe something changed, and a current application has two such reasons:

- **An event the template handles**, such as a `(click)` binding: our code just ran in response, so Angular checks the component afterward.
- **A signal changing**: a signal tells Angular when its value changes and which templates display it.

---

**Q5:** Why does a plain property changed inside a click handler update the screen, while the same change made inside a timer doesn't?

**A:** The click handler runs in response to an event the template handles, so Angular checks the component afterward and sees the new value. A timer's callback gives Angular neither reason to check, so **no check happens**: the value is correct and the screen keeps showing the old one, with no error.

```typescript
export class Countdown {
  secondsLeft = 10;

  constructor() {
    setTimeout(() => {
      this.secondsLeft = 9;     // the property changes, the screen doesn't
    }, 1000);
  }
}
```

Discussion point: when data is right and the screen is wrong, the useful question is "how was Angular supposed to find out about this change?", not "why is my value wrong?" Holding the value in a signal is the answer.

---

## 002 - Signals

**Q1:** A plain `seatsLeft` property goes stale when `seatsTaken` changes. What does it mean to declare a relationship instead of a value, and how does a signal find out who depends on it?

**A:** A plain property holds a value that was correct when assigned and has no link to its sources afterward. **Reactive state** declares the relationship once ("seats left is capacity minus seats taken") and the system keeps it true for every future value. The mechanism is **dependency tracking**: when a signal is read, it records the reader, and when it changes, it notifies them. Reading creates the link; there's no wiring to write.

```typescript
seatsLeft = computed(() => this.capacity() - this.seatsTaken());
```

---

**Q2:** Reading a signal is a function call rather than a property access. What does that call do besides return the current value?

**A:** Called inside a **reactive context** (a template, a `computed()`, or an `effect()`), the read registers the caller as a dependency, so the signal can notify it when the value changes. That registration is invisible and automatic, and it's the whole mechanism.

Discussion point: forgetting the parentheses in a template shows the signal object itself, such as `[Signal (seatsTaken): 18]`, and the build warns `NG8109: seatsTaken is a function and should be invoked`. It's the most common signal mistake.

---

**Q3:** Why does adding an item to an array signal with `push()` leave everything that depends on it unaware of the change?

**A:** A signal decides whether its value changed by comparing the new value with the old one **by reference**. `push()` changes the array in place, so the signal still holds the same reference and concludes nothing happened. Nothing is notified: a `computed()` over it keeps its cached value, and templates displaying it aren't told to refresh. The fix is always to produce a new array or object.

```typescript
// Wrong: the signal never finds out
this.enrolledNames().push('Ana');

// Right: a new array, so the signal sees a change
this.enrolledNames.update(names => [...names, 'Ana']);
```

Discussion point: the bug is quiet and can look intermittent. If the push happens in a click handler, the event alone refreshes the template, so a `{{ enrolledNames().join(', ') }}` may show the new name while a computed count beside it stays wrong. Objects work the same way: `this.course.update(c => ({ ...c, title: 'New title' }))`.

---

**Q4:** A computed signal has no `set()` or `update()`. What does that guarantee about derived values?

**A:** A **computed signal** is defined entirely by its computation, and the only way to change it is to change a signal it reads. So no code anywhere can make `seatsLeft` disagree with `capacity` and `seatsTaken`; the derived value is always consistent with its sources.

Discussion point: the other two properties support this. Computed signals are **cached** (recalculated only when a dependency changes, and not at all until read) and must be **pure** (read signals and return a value, with no side effects), because Angular decides when and whether to run the computation.

---

**Q5:** An effect that sets one signal from others works. Why is `computed()` the better tool for that, and what kind of work are effects actually meant for?

**A:** Deriving with an effect runs whether or not anything reads the result, makes the derived signal writable by any code, leaves a moment where a source has changed but the derived value hasn't caught up, and can loop if the written signal feeds back into the effect. `computed()` has none of these problems. **Effects** are for reaching *outside* the application: writing to storage, logging, driving a non-Angular library.

```typescript
// Wrong
effect(() => {
  this.seatsLeft.set(this.capacity() - this.seatsTaken());
});

// Right
seatsLeft = computed(() => this.capacity() - this.seatsTaken());
```

Discussion point: the rule of thumb is "is this producing a value? Use `computed()`." An effect whose body is `someSignal.set(...)` almost certainly should be a `computed()`.

---

## 003 - Data Binding

**Q1:** How does a binding's punctuation tell us which way data flows between the class and the template?

**A:** Square brackets mean data flowing **in** from the class, parentheses mean events flowing **out** to the class, and both together (the "banana in a box") mean both directions. Interpolation's `{{ }}` is also class to template, as text.

| Syntax | Name | Direction |
|---|---|---|
| `{{ value }}` | Interpolation | Class → template, as text |
| `[property]="value"` | Property binding | Class → template, as a value |
| `(event)="handler()"` | Event binding | Template → class |
| `[(property)]="value"` | Two-way binding | Both |

---

**Q2:** Why does interpolating a value containing `<b>` tags show the tags as text instead of bold text?

**A:** Interpolation always inserts **text**, and Angular escapes interpolated content. It's deliberate: it's a real defense against injecting markup or script from untrusted data, such as a course description a user typed.

---

**Q3:** Template expressions allow arithmetic, comparisons and method calls. Why does logic beyond simple arithmetic belong in a `computed()` signal on the class instead?

**A:** Logic in a template can't be tested or reused, and it re-runs every time the component is checked. A `computed()` signal is testable, can be read from several places, and is cached, recalculating only when a signal it reads changes. A practical test from the notes: if an expression needs a comment to explain it, it belongs in the class.

Discussion point: template expressions are deliberately restricted (no assignment outside event bindings, no `new`, no globals like `window` or `Math`) because they exist to read values, not to do work.

---

**Q4:** Why does `disabled="false"` disable a button, while `[disabled]="false"` leaves it enabled?

**A:** Without brackets, the text is an **HTML attribute**, and attributes are always strings. The `disabled` attribute disables a button just by being present, whatever its value. With brackets, Angular evaluates `false` as a real boolean and assigns it to the element's `disabled` **property**.

```html
<button disabled="false">Enroll</button>     <!-- disabled! -->
<button [disabled]="false">Enroll</button>   <!-- enabled -->
```

Discussion point: attributes come from markup and only set the element's starting properties; properties live on the element object and hold real values. The two can diverge: typing into an `<input>` changes its `value` property while its `value` attribute keeps the original. Angular binds to properties.

---

**Q5:** Why do some attributes, such as `colspan` and ARIA attributes, need the `attr.` prefix to be bound?

**A:** Property binding targets DOM properties, and these attributes have no matching DOM property, so `[colspan]` fails with "Can't bind to 'colspan'". **Attribute binding** with the `attr.` prefix sets the HTML attribute itself.

```html
<td [attr.colspan]="columnCount()">Total</td>
<button [attr.aria-label]="'Enroll in ' + title()">+</button>
```

---

**Q6:** `[(ngModel)]` looks like a special kind of binding. What is it actually made of?

**A:** It's shorthand for a property binding in plus an event binding out, with no special machinery:

```html
<input [(ngModel)]="studentName">

<!-- expands to -->
<input [ngModel]="studentName()" (ngModelChange)="studentName.set($event)">
```

Any property paired with an event named `<property>Change` can be bound two-way this way, which includes properties on our own components (covered in the Component Communication and Services unit).

Discussion point: it replaces the manual pattern of `[value]` plus an `(input)` handler that reads `$event.target`, which needs a cast because TypeScript only knows the target as a general `EventTarget`.

---

**Q7:** Every other binding reads a signal with parentheses. Why does `[(ngModel)]="studentName"` name the signal without them?

**A:** A two-way binding has to **write** as well as read. `studentName()` would hand Angular the current value, a plain string it can't write back to. Naming the signal itself gives Angular the signal, so it can read it to fill the field and set it when the user types.

---

**Q8:** Without `FormsModule`, the build reports that `ngModel` "isn't a known property of 'input'." Why is that message accurate, even though the binding is written correctly?

**A:** A plain `<input>` element really has no `ngModel` property. `ngModel` is supplied by Angular's forms package, and without `FormsModule` in the component's `imports`, nothing in that template provides it. The error is `NG8002`, and the fix is the import, not the binding.

```typescript
@Component({
  imports: [FormsModule],
  selector: 'app-enroll-form',
  templateUrl: './enroll-form.html',
})
```

Discussion point: this follows the same pattern as the Components unit's `NG8001` for a component missing from `imports`. When a template error names something that clearly exists, check `imports` first.

---

**Q9:** When is a template reference variable a better way to get a field's value than binding the field to a signal, and when isn't it?

**A:** A **template reference variable** (`#promoCode`) points at the element itself, so a handler can read its value at the moment it's needed, with no signal, binding or `$event`. That suits one-off reads, such as an Apply button reading a promo code, and imperative actions like focusing an input. It's the wrong choice for state the component needs to keep or react to, because the variable is visible only inside the template and the class can't see it.

```html
<input #promoCode placeholder="Promo code">
<button (click)="applyCode(promoCode.value)">Apply</button>
```

Discussion point: because nothing is bound, setting signals won't change such a field. A "Clear" method that resets the component's signals empties a `[(ngModel)]` field but leaves a `#ref` field's text in place.

---

## 004 - Change Detection

**Q1:** A zoneless app runs change detection only when it's told something relevant happened, rather than after every asynchronous activity. What does it give up by working that way, and what does it gain?

**A:** It gives up **automatic pickup of plain properties**. A pass is scheduled only by an event bound in a template, a signal a template reads changing, a component receiving a new input value, or an explicit mark such as the `async` pipe's. A plain property changed in a timer or a browser callback is none of those, so it stays off the screen until something else refreshes that component. In exchange, there's **no library patching browser APIs**, no pass after every timer and network callback whether or not anything displayed changed, and a clear rule for what reaches the screen: hold displayed state in signals.

Discussion point: older apps use **Zone.js**, which patches `setTimeout`, `addEventListener` and friends so Angular runs a pass after any asynchronous activity. In those apps a plain property changed in a timer does update, which is why older code relies on plain properties where current code uses signals.

---

**Q2:** How do signals let Angular do work in proportion to what changed rather than to the size of the app?

**A:** When a template reads a signal, the signal records that component as a **dependent**. When the signal changes, Angular marks **exactly those components** and schedules a pass that refreshes them, skipping components nothing marked. Without that information, a framework has to check everything to find what differs. With it, Angular is told where the changes are.

```
Without precise information:  something happened  →  check everything  →  find what differs
With signals:                 seatsTaken changed   →  mark its readers  →  refresh only them
```

Discussion point: Angular DevTools' **Profiler** makes this visible, showing which components each pass refreshed and how long each took. A component refreshed far more often than expected, or slow each time, usually has work in a template binding that belongs in a `computed()`.
