# Change Detection

*How Angular Updates the Screen* introduced **change detection**: the process that keeps the screen in sync with our data. Angular refreshes a component only when it has a reason to believe something changed, re-evaluates its bindings, and updates just the DOM that differs. With signals and data binding in hand, we can look at the process itself: what a refresh does, what triggers one, and why signals make it precise.

---

## What Change Detection Does

Change detection runs over the component tree in **passes**. In a pass, Angular visits components from the root downward. For each component that needs refreshing, it re-evaluates every binding in the template, compares each result with what it rendered last time, and updates only the pieces of DOM that differ: one text node, one property. A component that doesn't need refreshing keeps its current DOM, untouched.

Two things follow from that:

- **Components aren't re-created.** The component instance persists between passes, and its constructor never runs again. A "re-render" means bindings were re-evaluated, nothing more.
- **Bindings run often.** Every binding in a refreshed template is evaluated on every pass that reaches it. That's why template expressions should stay cheap, and why anything more than simple arithmetic belongs in a `computed()`, which is cached.

The question that matters, then, is when a pass happens at all.

---

## Zoneless: What Triggers an Update

A new Angular 22 project is **zoneless**: nothing watches the browser in general. Angular schedules a pass only when it's told that something relevant happened:

- **An event bound in a template fires.** A `(click)` handler runs, and Angular schedules a pass afterward. This is why the click handler in the Components unit updated the screen even though it changed a plain property.
- **A signal read by a template changes.** The signal tells Angular which components display it.
- **A parent passes a component a new input value.** Inputs arrive in the Component Communication and Services unit.
- **Something marks a component for checking explicitly.** The `async` pipe, from the HttpClient unit, does this when a new value arrives.

Anything else gives Angular no reason to look. A plain property changed in a `setTimeout`, a `setInterval`, or a callback from a browser API stays off the screen, with no error, until something else happens to refresh that component. That's the "value changed but the screen didn't" bug from *How Angular Updates the Screen*, and its fix is always the same: hold the value in a signal.

---

## How Signals Tell Angular Exactly What Changed

Signals are what make this work without a framework watching everything. When a template reads a signal, the signal records that component as a dependent. When the signal changes, Angular marks **exactly those components** for refreshing and schedules a pass. The pass walks down to them and refreshes them; components that nothing marked are skipped.

```
Without precise information:  something happened  →  check everything  →  find what differs
With signals:                 seatsTaken changed   →  mark its readers  →  refresh only them
```

*The difference between searching for changes and being told where they are.*

The work done per change is proportional to what actually changed, not to the size of the app. That's also why signals are the recommended way to hold anything a template displays: they're the one source of change that always reaches the right components, wherever the change comes from, including a timer. It's also why the *Signals* rule about producing new arrays and objects matters: a mutated array is still the same array, so the signal never marks its readers at all.

---

## Inspecting Updates with Angular DevTools

**Angular DevTools** is a browser extension (for Chrome and Firefox) that adds an **Angular** tab to the browser's developer tools.

- The **Components** view shows the live component tree. Selecting a component shows its properties and current signal values, and values can be edited in place to see how the component renders with different data.
- The **Profiler** records change detection while we use the app. For each pass it shows which components were refreshed and how long each took.

The Profiler makes this topic's ideas visible: record a timer ticking and we can see that only the component reading the timer's signal is refreshed. It's also the quickest way to investigate a slow screen. A component that's refreshed far more often than expected, or takes long each time, is usually doing work in a template binding that belongs in a `computed()`.

> **In older code:** applications depend on **Zone.js**, a library that patches browser APIs such as `setTimeout` and `addEventListener` so that Angular runs a pass after any asynchronous activity, and register it with `provideZoneChangeDetection()`. In those apps, a plain property changed in a timer does reach the screen, which is why older code relies on plain properties where current code uses signals.

---

## Key Takeaways

- Change detection runs in passes over the component tree. Each refreshed component re-evaluates its bindings and updates only the DOM that differs; components aren't re-created.
- Angular 22 apps are zoneless: a pass is scheduled by a template event, a signal change, a new input value, or an explicit mark such as the `async` pipe's. A plain property changed in a timer gives Angular no reason to look.
- Signals mark exactly the components that read them, so the work per change is proportional to what changed. A mutated array or object marks nothing.
- Angular DevTools shows the component tree and profiles which components each pass refreshed.
