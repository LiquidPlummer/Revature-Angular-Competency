# ANG-GCE-LIFECYCLE: Lifecycle and Change Detection

This project is a small course catalog: a list of courses, each with a **View** button that opens a detail panel showing the course, its seat status, a **Take a seat** button and a timer counting how long the panel has been open. Through it we'll explore the lifecycle hooks Angular calls as a component is created and destroyed, how a component cleans up after itself with `ngOnDestroy` and `DestroyRef`, and how a zoneless, OnPush application decides which components to update when something changes.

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

Open `http://localhost:4200`. We should see "Course Catalog" and a list of five courses, each with a **View** button. Open the browser's dev tools (**F12**) on the **Console** tab and keep it open; most of this walkthrough happens there.

The project is small:

```
App                    the list, and a switch between list and detail
└── CourseDetail       one course, with a timer        features/courses/course-detail/
    └── SeatStatus     "Open", "Almost full" or "Full"  features/courses/seat-status/

Catalog                a service holding the course data  features/courses/catalog.ts
```

*The component tree, and the service the detail loads its course from.*

---

## A Component's Life

`App` decides whether the list or the detail is on screen with an `@if`:

```html
@if (showDetail()) {
  <button (click)="showDetail.set(false)">Back to the list</button>
  <app-course-detail [courseId]="selectedId()" />
} @else {
  ...the list...
}
```

*From `src/app/app.html`. Viewing a course creates a `CourseDetail`; going back destroys it.*

An `@if` doesn't hide a component; it creates it when the condition becomes true and destroys it when the condition turns false. That makes `CourseDetail` a good place to watch a component's whole life. At a few points along the way, Angular calls methods on our class if we've defined them. These are **lifecycle hooks**, and `CourseDetail` logs each one.

**Try it:** click **View** next to Angular Foundations. The console shows:

```
CourseDetail: constructor
CourseDetail: ngOnInit, courseId is 101
  title in the DOM yet? false
CourseDetail: ngAfterViewInit
  title in the DOM yet? true
```

*The hooks Angular calls as a component is created, in order.*

Now click **Back to the list**:

```
CourseDetail: ngOnDestroy
CourseDetail: DestroyRef callback, timer stopped
```

*The hooks Angular calls as a component is destroyed.*

View a different course and the sequence starts again from the constructor: a new `@if` block means a **brand-new instance**, not the old one reused. The rest of this section looks at each of these moments in turn.

The class declares the hooks it uses by implementing their interfaces:

```typescript
export class CourseDetail implements OnInit, AfterViewInit, OnDestroy {
```

*From `course-detail.ts`. Each interface matches one hook method.*

Angular calls `ngOnInit()` whether or not `OnInit` is declared, but declaring it catches typos: a misspelled `ngOnInt()` would be an ordinary method that never runs, and the interface makes that a build error.

---

## `ngOnInit`: Loading the Course

`CourseDetail` receives only an id. Loading the course itself is its first piece of work, and it happens in `ngOnInit`:

```typescript
courseId = input.required<number>();

private catalog = inject(Catalog);
private destroyRef = inject(DestroyRef);

protected course = signal<Course | undefined>(undefined);

constructor() {
  console.log('CourseDetail: constructor');
}

ngOnInit() {
  console.log(`CourseDetail: ngOnInit, courseId is ${this.courseId()}`);
  ...
  this.course.set(this.catalog.find(this.courseId()));
  ...
}
```

*From `course-detail.ts`. Dependencies are injected as the object is built; the work starts in `ngOnInit`.*

Why not load the course in the constructor? Because **inputs aren't set when the constructor runs.** Angular creates the instance first, assigns the inputs, then calls `ngOnInit`. Reading a required input in the constructor is a build error, NG8118, which reports that the input "does not have a value in this context". The constructor's job is to produce a valid object, which for this class means its `inject()` calls. **The constructor wires up dependencies; `ngOnInit` starts doing things.**

`ngOnInit` runs **once**. That's right for a one-time action like loading data or starting a timer. A value *derived* from an input is different: it belongs in a `computed()`, which stays correct for every future value with no hook at all. `SeatStatus` does exactly that with its `label`, as we'll see below.

Until `ngOnInit` runs, `course()` is `undefined`, so the template guards it:

```html
@if (course(); as course) {
  <section>
    <h2>{{ course.title }}</h2>
    ...
```

*From `course-detail.html`. Nothing renders until the course is loaded.*

`as course` names the value the condition produced. Inside the block, TypeScript knows it isn't `undefined`, so `course.title` needs no further checks.

---

## `ngAfterViewInit`: When the DOM Exists

Look again at the two "title in the DOM yet?" lines in the console. Both come from the same helper, which asks the browser whether the detail's `<h2>` exists:

```typescript
ngAfterViewInit() {
  console.log('CourseDetail: ngAfterViewInit');
  console.log(`  title in the DOM yet? ${this.titleIsRendered()}`);
}

private titleIsRendered() {
  return document.querySelector('app-course-detail h2') !== null;
}
```

*From `course-detail.ts`. Checking for the rendered heading.*

In `ngOnInit` the answer is `false`: the inputs are set, but the template hasn't been rendered yet. In `ngAfterViewInit` it's `true`. That hook runs once, after the component's template and all its child components have been rendered, which makes it the first moment the component's DOM exists. Code that needs real elements belongs there: measuring an element, focusing an input, or handing an element to a third-party library such as a chart.

The view has already been rendered when `ngAfterViewInit` runs. If code there needs to change what the template shows, it should set a **signal**, so Angular knows to render the component again. A plain property changed in this hook may never appear.

---

## Cleaning Up: `DestroyRef` and `ngOnDestroy`

The detail panel counts how long it's been open. The rest of `ngOnInit` starts a timer:

```typescript
protected secondsOpen = signal(0);

ngOnInit() {
  ...
  const timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
  this.destroyRef.onDestroy(() => {
    clearInterval(timerId);
    console.log('CourseDetail: DestroyRef callback, timer stopped');
  });
}
```

*From `course-detail.ts`. Starting a timer, and registering the code that stops it.*

When Angular destroys a component, it removes its DOM and its template's event listeners. It can't undo things the component started *outside* Angular. `setInterval` registers the callback with the browser, which knows nothing about Angular, so without cleanup the interval would keep firing after the component is gone, and because the callback refers to the component, the destroyed instance couldn't be garbage-collected either.

**`DestroyRef`** is injected like a service (`private destroyRef = inject(DestroyRef)`), and its `onDestroy()` registers a callback Angular runs when the component is destroyed. The benefit is **proximity**: the cleanup sits right next to the setup it undoes, so it's hard to add one and forget the other, and `timerId` can stay a local variable.

The same cleanup can be written in the **`ngOnDestroy`** hook, which runs just before the component is destroyed. `CourseDetail` uses it only to log, but the timer version would look like this:

```typescript
private timerId?: number;

ngOnInit() {
  this.timerId = setInterval(() => this.secondsOpen.update((s) => s + 1), 1000);
}

ngOnDestroy() {
  clearInterval(this.timerId);
}
```

*The `ngOnDestroy` equivalent. The id has to be kept in a field so a different method can find it.*

The console showed the order: `ngOnDestroy` first, then the `DestroyRef` callbacks.

**Try it:** let's see a leak. In `ngOnInit`, make the timer log each tick, and comment out the cleanup:

```typescript
const timerId = setInterval(() => {
  this.secondsOpen.update((s) => s + 1);
  console.log('tick', this.courseId());
}, 1000);
// this.destroyRef.onDestroy(() => {
//   clearInterval(timerId);
//   console.log('CourseDetail: DestroyRef callback, timer stopped');
// });
```

*A timer with no cleanup.*

Save, view Angular Foundations, then go back to the list. `tick 101` keeps appearing, from a component that no longer exists. View TypeScript Deep Dive and go back: now `tick 101` and `tick 102` alternate. Every visit leaves another interval running. That's how an app that's fine at first gets slower the longer it's used. Restore the original lines before moving on.

### The Other Hooks

Angular has five more hooks: `ngOnChanges`, `ngDoCheck`, `ngAfterContentInit`, `ngAfterContentChecked` and `ngAfterViewChecked`. Most components never need them; the unit's notes describe each. Older code often uses **`ngOnChanges`** to react when an input changes. With signal inputs, a value derived from an input is a `computed()` instead, which is what `SeatStatus` does next.

---

## Change Detection: What Triggers an Update

Watch the "Open for N seconds" line in the detail panel tick up. That's **change detection** at work: the process that keeps the screen in sync with our data. Angular refreshes a component only when it has a reason to believe something changed, re-evaluates its template's bindings, and updates just the DOM that differs.

This project, like every new Angular 22 project, is **zoneless**: nothing watches the browser in general. Angular schedules an update only when it's told that something relevant happened:

- an event bound in a template fires, such as a `(click)`;
- a signal read by a template changes;
- a parent passes a component a new input value;
- something marks a component for checking explicitly, as the `async` pipe from the HttpClient unit does.

The timer works because `secondsOpen` is a signal. Each `update()` tells Angular that `CourseDetail`'s template needs refreshing.

**Try it:** make `secondsOpen` a plain number. In `course-detail.ts`, change the field to `protected secondsOpen = 0;` and the interval to `setInterval(() => this.secondsOpen++, 1000)`. In `course-detail.html`, change `{{ secondsOpen() }}` to `{{ secondsOpen }}`. Save and view a course. The panel says "Open for 0 seconds" and stays there, with no error. The number *is* changing, but nothing tells Angular. Now click **Take a seat**: the click refreshes the component, and the timer jumps to the right value, then freezes again. Restore the signal before moving on.

---

## OnPush: Why `SeatStatus` Updates

`SeatStatus` receives the course as an input and derives its label:

```typescript
export class SeatStatus {
  course = input.required<Course>();

  protected label = computed(() => {
    const seatsLeft = this.course().seatsLeft;
    if (seatsLeft === 0) {
      return 'Full';
    }
    return seatsLeft <= 3 ? `Almost full: ${seatsLeft} left` : 'Open';
  });
}
```

*From `seat-status.ts`. A label derived from the course input.*

Even when an update runs, Angular doesn't check every component. Every component in Angular 22 uses the **OnPush** strategy by default, which means it's checked only when it has a reason of its own: an input received a new value, a signal its template reads changed, an event fired in its template or a descendant's, or it was marked explicitly. Inputs are compared **by reference**: a different object counts as a new value; the same object with changed contents doesn't.

That's why `takeSeat()` builds a new object:

```typescript
protected takeSeat() {
  this.course.update((course) => course && { ...course, seatsLeft: course.seatsLeft - 1 });
}
```

*From `course-detail.ts`. A new course object, with one seat fewer.*

**Try it:** view Angular Foundations and click **Take a seat** three times. "Seats left" and the status move together: "Almost full: 2 left", then 1, then "Full", and the button disables. Each click puts a new object in the signal, so `SeatStatus` receives a new input value, its `computed()` recalculates, and it's checked.

**Try it:** now mutate instead. Replace the body of `takeSeat()` with:

```typescript
const course = this.course();
if (course) {
  course.seatsLeft--;
}
```

*Changing the existing object in place.*

Save, view Angular Foundations and click **Take a seat**. "Seats left" drops to 2, because the click happened in `CourseDetail`'s template, so `CourseDetail` was checked and its binding read the new number. The status still says "Almost full: 3 left". `SeatStatus` received the *same object* as before, so OnPush saw no reason to check it, and the signal holding the course never changed, so its `computed()` had no reason to recalculate either. The screen is half-updated, with no error.

That's the same rule the Component Communication and Services unit gave for a child: don't mutate shared objects. Immutable updates satisfy every reference check in Angular at once: signals, `computed()`, pure pipes and OnPush inputs. Restore the original `takeSeat()` before moving on.

---

## How Signals Tell Angular Exactly What Changed

When a template reads a signal, the signal records that component as a dependent. When the signal changes, Angular marks **exactly those components** for checking and schedules an update. Components nothing marked are skipped.

The timer shows it. Every second, `secondsOpen` changes. Only `CourseDetail` reads it, so only `CourseDetail` is checked. `SeatStatus` sits inside it, but its input hasn't changed and it reads no signal that changed, so it's skipped, and `App`'s bindings aren't re-evaluated either. The work per change is proportional to what actually changed, not to the size of the app.

### Watching It in Angular DevTools

**Angular DevTools** is a browser extension for Chrome and Firefox that adds an **Angular** tab to the dev tools.

- The **Components** view shows the live tree. Select `CourseDetail` and we can see its `courseId` input and the current values of its `course` and `secondsOpen` signals.
- The **Profiler** records change detection while we use the app. Start a recording, let the timer tick a few times, click **Take a seat**, and stop. Each entry shows which components that update refreshed and how long each took. Compare a timer tick with the click: the click refreshes `SeatStatus` as well, because it received a new course; the tick doesn't.

The Profiler is the quickest way to investigate a slow screen: a component that's checked far more often than expected, or takes long each time, is usually doing work in a template binding that belongs in a `computed()`.

> **In older code:** applications depend on **Zone.js**, a library that patches browser APIs such as `setTimeout` and `addEventListener` so that Angular runs an update after any asynchronous activity, registered with `provideZoneChangeDetection()`. Components that opt out of OnPush declare `changeDetection: ChangeDetectionStrategy.Eager`, which checks them on every update that reaches them; before Angular 22 that was the default, named `ChangeDetectionStrategy.Default`.

---

## Key Takeaways

- Hooks run in order: `constructor`, `ngOnInit`, `ngAfterViewInit`, then `ngOnDestroy` (followed by `DestroyRef` callbacks). An `@if` creates a new instance each time its condition becomes true.
- Inputs aren't set in the constructor. Inject dependencies there; start work in `ngOnInit`. Values derived from inputs belong in `computed()`.
- `ngAfterViewInit` is the first point the component's DOM exists.
- Anything started outside Angular, such as an interval, must be stopped when the component is destroyed, with `DestroyRef.onDestroy()` beside the setup or in `ngOnDestroy`. Otherwise it keeps running and keeps the dead component alive.
- Angular 22 apps are zoneless: updates are triggered by template events, signal changes, new input values and explicit marks. A plain property changed in a timer gives Angular no reason to look.
- Components are OnPush by default: checked only when they have a reason of their own. Mutating an object passed as an input leaves the child stale; produce new objects.
- Signals mark exactly the components that read them, and Angular DevTools' Profiler shows which components each update checked.
