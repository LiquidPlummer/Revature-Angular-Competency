# Signals

A **signal** is a value that knows who is reading it. When it changes, it notifies those readers, including the templates that display it. That's the whole idea, and everything in these notes follows from it.

---

## From Values to Relationships

A plain property is inert. It holds a value, and when it changes, nothing else happens:

```typescript
export class Enrollment {
  seatsTaken = 18;
  seatsLeft = 25 - 18;
}
```

*Plain properties. `seatsLeft` was correct when it was assigned and has no relationship to `seatsTaken` afterward.*

Change `seatsTaken` and `seatsLeft` is now wrong. It stays wrong until something recalculates it, and remembering to do that everywhere `seatsTaken` changes is our job. It's the same problem as the last topic, one level in: there, the DOM went stale relative to our data; here, our own derived values go stale relative to their sources.

**Reactive state** means declaring the *relationship* once and letting the system maintain it: not "seats left is 7," but "seats left is capacity minus seats taken," true for every future value. The mechanism is **dependency tracking**: when a signal is read, it records who read it, and when it changes, it notifies them. Reading a value is what creates the link; there's no wiring to write.

---

## `signal()`: Creating and Changing State

```typescript
import { signal } from '@angular/core';

export class CourseCard {
  title = signal('Angular Foundations');
  seatsTaken = signal(18);
  enrolledNames = signal<string[]>([]);
}
```

*Creating signals. The initial value sets the type; a type parameter such as `<string[]>` is there when inference needs help.*

### Reading

A signal is read by calling it:

```typescript
console.log(this.seatsTaken());   // 18
```

```html
<p>{{ seatsTaken() }} seats taken</p>
```

*Reading a signal in code and in a template. The parentheses are required in both.*

Calling a signal is more than a getter. Reading it inside a **reactive context** (a template, a `computed()`, or an `effect()`) registers that reader as a dependency, so the signal can notify it later. That registration is invisible and automatic, and it's the entire mechanism.

Forgetting the parentheses in a template is the most common signal mistake. `{{ seatsTaken }}` displays the signal object itself, something like `[Signal (seatsTaken): 18]`, and the build warns `NG8109: seatsTaken is a function and should be invoked`.

### Writing

```typescript
this.seatsTaken.set(20);                      // replace the value outright
this.seatsTaken.update(taken => taken + 1);   // derive from the current value
```

*`set()` assigns a new value; `update()` computes the new value from the current one.*

Use `set()` when the new value is known on its own. Use `update()` when it depends on what's there already: an increment, a toggle, adding to a list.

For arrays and objects, **always produce a new value instead of mutating the existing one**:

```typescript
// Wrong: the signal never finds out
this.enrolledNames().push('Ana');

// Right: a new array, so the signal sees a change
this.enrolledNames.update(names => [...names, 'Ana']);
```

*Adding to an array signal. Mutating the existing array leaves the signal holding the same reference, so nothing is notified.*

A signal decides whether its value changed by comparing the new value to the old one by reference. `push()` changes the array in place, the reference is identical, and the signal concludes nothing happened. It's the most common signals bug, and it's quiet: the data really did change, but a `computed()` built on the signal keeps its old value, and a template that displays the signal isn't told to refresh. Objects work the same way, so we update them by spreading into a new object, as in `this.course.update(c => ({ ...c, title: 'New title' }))`.

---

## `computed()`: Derived Values

A **computed signal** derives its value from other signals and stays correct automatically:

```typescript
import { signal, computed } from '@angular/core';

export class CourseCard {
  capacity = signal(25);
  seatsTaken = signal(18);

  seatsLeft = computed(() => this.capacity() - this.seatsTaken());
  isFull = computed(() => this.seatsLeft() === 0);
}
```

*Computed signals. Each reads other signals, and a change to `capacity` or `seatsTaken` keeps both correct.*

The dependencies are discovered by *reading*, not declared. `isFull` reads `seatsLeft()`, which reads `capacity()` and `seatsTaken()`, so Angular knows the whole chain. Add another signal to a computation later and it's tracked automatically. A computed signal is read like any other, as `{{ seatsLeft() }}`.

Computed signals have three properties worth knowing:

- **Cached.** The value is calculated once and stored. It's recalculated only when a signal it read actually changes, so reading `seatsLeft()` five times does the subtraction once. Even before it's read, nothing is calculated; a computed that nothing reads costs nothing.
- **Read-only.** There's no `set()` or `update()`. The value is defined entirely by its computation, and the only way to change it is to change a signal it reads. That's what makes derived state trustworthy: no code anywhere can make `seatsLeft` disagree with `capacity` and `seatsTaken`.
- **Pure.** A computation should read signals and return a value, nothing else: no writing to other signals, no logging, no requests. Angular decides when (and whether) to run it, so side effects inside it would fire unpredictably or not at all.

---

## `effect()`: Side Effects

An **effect** runs a function whenever the signals it reads change:

```typescript
import { signal, effect } from '@angular/core';

export class CourseCard {
  favorite = signal(false);

  constructor() {
    effect(() => {
      localStorage.setItem('favorite-course', String(this.favorite()));
    });
  }
}
```

*An effect saving a signal to the browser's `localStorage`. It runs once when created and again whenever `favorite` changes.*

Like `inject()`, an effect must be created in an injection context, usually the constructor or a field initializer, so Angular can clean it up when the component goes away.

### Why Effects Are Easy to Misuse

An effect is the exit from the reactive system, and reaching for one is often a sign that something which is really a *value* has been modelled as an *action*. The most common misuse is deriving state:

```typescript
// Wrong
effect(() => {
  this.seatsLeft.set(this.capacity() - this.seatsTaken());
});

// Right
seatsLeft = computed(() => this.capacity() - this.seatsTaken());
```

*Deriving a value with an effect versus with `computed()`.*

The effect version works and is worse in every way. It runs whether or not anything reads the result, `seatsLeft` is now writable by any code, and for a moment `seatsTaken` has changed while `seatsLeft` hasn't caught up. **If an effect's body is `someSignal.set(...)`, it should almost certainly be a `computed()`.** Effects that write signals can also loop, when the written signal feeds back into something the effect reads.

The test is simple: is this producing a *value*? Use `computed()`. Is it reaching *outside* the application, such as writing to storage, logging, or driving a non-Angular library? That's an effect.

---

## Signals vs. Plain Properties

Plain properties still work, and the Components unit used them. The difference shows up in three places:

- **Updates from anywhere.** As the last topic showed, a plain property updates the screen only when it changes in an event the template handles. A signal updates the screen wherever it changes: in a timer, a callback, or a service.
- **Derived values.** A plain property can't stay in sync with another; it needs a method that runs on every check, or code we must remember to run. `computed()` does it automatically and only when needed.
- **Precision.** A signal tells Angular exactly which components display it, so Angular refreshes those and leaves the rest alone.

The guidance for new code: **use a signal for any state a template displays or a computed value depends on.** Plain properties suit constants and internal values nothing displays.

---

## Key Takeaways

- A signal tracks who reads it and notifies them when it changes. Reading it in a template, `computed()`, or `effect()` registers the dependency.
- Read a signal by calling it: `seatsTaken()`. Without the parentheses, a template shows the signal object and the build warns `NG8109`.
- `set()` replaces a value; `update()` derives it from the current one. Always produce new arrays and objects, because mutation leaves the reference unchanged and nothing is notified.
- `computed()` declares derived values that stay correct automatically. They're cached, read-only, and must stay pure.
- `effect()` is for reaching outside the application, such as storage or logging. Setting a signal inside an effect almost always means a `computed()` was wanted.
- Prefer signals for anything a template displays: they update the screen from anywhere, derive cleanly, and tell Angular precisely what changed.
