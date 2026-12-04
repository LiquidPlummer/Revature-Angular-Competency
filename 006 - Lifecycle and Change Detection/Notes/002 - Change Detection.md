# Change Detection

The Signals and Data Binding unit introduced **change detection**: the process that keeps the screen in sync with our data. Angular refreshes a component only when it has a reason to believe something changed, re-evaluates its bindings, and updates just the DOM that differs. These notes look at how an Angular 22 application decides *which* components to refresh, and why that makes some bugs possible and others impossible.

---

## What Change Detection Does

Change detection runs over the component tree in **passes**. In a pass, Angular visits components from the root downward, and for each component it decides to **check**, it re-evaluates every binding in the template and updates whatever changed. A component it doesn't check keeps its current DOM, untouched.

Two questions govern every pass:

1. **When does a pass happen at all?** That's what scheduling, zoneless or not, decides.
2. **Which components does a pass check?** That's what a component's change detection strategy decides.

In Angular 22, the answers are **zoneless** and **OnPush**, and both are the defaults for a new project.

---

## Zoneless: What Triggers an Update

A new Angular 22 project is **zoneless**: nothing watches the browser in general. Angular schedules a pass only when it's told that something relevant happened:

- **An event bound in a template fires.** A `(click)` handler runs, and Angular schedules a pass afterward.
- **A signal read by a template changes.** The signal tells Angular which components display it.
- **A parent passes a component a new input value.** This happens during the parent's own check.
- **Something marks a component for checking explicitly.** The `async` pipe, from the HttpClient unit, does this when a new value arrives.

Anything else gives Angular no reason to look. A plain property changed in a `setTimeout`, a `setInterval`, or a callback from a browser API stays off the screen, with no error, until something else happens to refresh that component. That's the "value changed but the screen didn't" bug from the Signals and Data Binding unit, and its fix is the same: hold the value in a signal.

---

## OnPush: When a Component Is Re-Checked

Even when a pass runs, Angular doesn't check every component. In Angular 22, every component uses the **OnPush** strategy by default, which means it's checked only when it has a reason of its own:

- **One of its inputs received a new value.** Inputs are compared by reference, so a different object counts and the same object with changed contents doesn't.
- **A signal its template reads changed.**
- **An event bound in its own template, or in a descendant's, fired.** Handling the event marks that component and every ancestor up to the root for checking.
- **It was marked for checking explicitly**, for example by the `async` pipe.

Every other component is skipped, along with its DOM. In a large app, a click in one corner checks the clicked component and its ancestors, and leaves everything else alone.

### Mutation Is What OnPush Can't See

The Component Communication and Services unit showed why a child shouldn't mutate its parent's object. OnPush makes the reverse visible too: a parent that mutates an object it already passed down leaves the child stale.

```typescript
export class CourseList {
  protected course: Course = { id: 101, title: 'Angular Foundations', seatsLeft: 3 };

  protected takeSeat() {
    this.course.seatsLeft--;      // same object, new contents
  }
}
```

```html
<p>List sees {{ course.seatsLeft }}</p>
<app-course-card [course]="course" />
```

*A parent mutating an object it passes to a child.*

Click the parent's button and the parent's own paragraph updates: the click happened in its template, so it was checked. The card keeps showing 3. Its input received the *same object* as before, so as far as OnPush is concerned nothing changed, and the card is never checked.

The fix is the one that keeps signals working too: produce a new object, ideally in a signal.

```typescript
protected course = signal<Course>({ id: 101, title: 'Angular Foundations', seatsLeft: 3 });

protected takeSeat() {
  this.course.update((c) => ({ ...c, seatsLeft: c.seatsLeft - 1 }));
}
```

*A new object in a signal. The child receives a new input value and is checked.*

Immutable updates satisfy every reference check in Angular at once: signals, `computed()`, pure pipes, and OnPush inputs.

---

## How Signals Tell Angular Exactly What Changed

Signals are what make this model work without a framework watching everything. When a template reads a signal, the signal records that component as a dependent. When the signal changes, Angular marks **exactly those components** for checking and schedules a pass. The pass walks down to them and refreshes them; OnPush components that nothing marked are skipped.

```
Without precise information:  something happened  →  check everything  →  find what differs
With signals:                 enrolled changed     →  mark its readers  →  refresh only them
```

*The difference between searching for changes and being told where they are.*

The work done per change is proportional to what actually changed, not to the size of the app. That's also why signals are the recommended way to hold anything a template displays: they're the one source of change that always reaches the right components, wherever the change comes from, including a timer.

---

## Inspecting Updates with Angular DevTools

**Angular DevTools** is a browser extension (for Chrome and Firefox) that adds an **Angular** tab to the browser's developer tools.

- The **Components** view shows the live component tree. Selecting a component shows its inputs, properties and signal values, and values can be edited in place to see how the component renders with different data.
- The **Profiler** records change detection while we use the app. For each pass it shows which components were checked and how long each took.

The Profiler makes this unit's ideas visible. Record a click and we can see that only the clicked component and its ancestors were checked. It's also the quickest way to investigate a slow screen: a component that's checked far more often than expected, or takes long each time, is usually doing work in a template binding that belongs in a `computed()`.

> **In older code:** applications depend on **Zone.js**, a library that patches browser APIs such as `setTimeout` and `addEventListener` so that Angular runs a pass after any asynchronous activity, and register it with `provideZoneChangeDetection()`. Components that opt out of OnPush declare `changeDetection: ChangeDetectionStrategy.Eager`, which checks the component on every pass that reaches it; before Angular 22 that was the default, named `ChangeDetectionStrategy.Default`.

---

## Key Takeaways

- Change detection runs in passes over the component tree; each checked component re-evaluates its bindings and updates only the DOM that differs.
- Angular 22 apps are zoneless by default: a pass is scheduled by a template event, a signal change, a new input value, or an explicit mark such as the `async` pipe's. A plain property changed in a timer gives Angular no reason to look.
- Components are OnPush by default: checked only when an input gets a new reference, a signal they read changes, an event fires in them or a descendant, or they're marked explicitly.
- Mutating an object that was passed as an input leaves an OnPush child stale. Produce new objects, ideally in signals.
- Signals mark exactly the components that read them, so the work per change is proportional to what changed.
- Angular DevTools shows the component tree and profiles which components each pass checked.
