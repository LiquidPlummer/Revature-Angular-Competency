# Reading Questions: Signals and Data Binding

## 001 - How Angular Updates the Screen

1. Without a framework, why does keeping the screen in agreement with our data get harder as an app grows?
2. Angular templates are declarative. What work does that move out of our code and into the framework?
3. When we say a component "re-rendered," what actually happens to its DOM and its class instance?
4. Why doesn't Angular simply watch every property in the app for changes, and what does it rely on instead to know a component needs refreshing?
5. Why does a plain property changed inside a click handler update the screen, while the same change made inside a timer doesn't?

## 002 - Signals

1. A plain `seatsLeft` property goes stale when `seatsTaken` changes. What does it mean to declare a relationship instead of a value, and how does a signal find out who depends on it?
2. Reading a signal is a function call rather than a property access. What does that call do besides return the current value?
3. Why does adding an item to an array signal with `push()` leave everything that depends on it unaware of the change?
4. A computed signal has no `set()` or `update()`. What does that guarantee about derived values?
5. An effect that sets one signal from others works. Why is `computed()` the better tool for that, and what kind of work are effects actually meant for?

## 003 - Data Binding

1. How does a binding's punctuation tell us which way data flows between the class and the template?
2. Why does interpolating a value containing `<b>` tags show the tags as text instead of bold text?
3. Template expressions allow arithmetic, comparisons and method calls. Why does logic beyond simple arithmetic belong in a `computed()` signal on the class instead?
4. Why does `disabled="false"` disable a button, while `[disabled]="false"` leaves it enabled?
5. Why do some attributes, such as `colspan` and ARIA attributes, need the `attr.` prefix to be bound?
6. `[(ngModel)]` looks like a special kind of binding. What is it actually made of?
7. Every other binding reads a signal with parentheses. Why does `[(ngModel)]="studentName"` name the signal without them?
8. Without `FormsModule`, the build reports that `ngModel` "isn't a known property of 'input'." Why is that message accurate, even though the binding is written correctly?
9. When is a template reference variable a better way to get a field's value than binding the field to a signal, and when isn't it?

## 004 - Change Detection

1. A zoneless app runs change detection only when it's told something relevant happened, rather than after every asynchronous activity. What does it give up by working that way, and what does it gain?
2. How do signals let Angular do work in proportion to what changed rather than to the size of the app?
