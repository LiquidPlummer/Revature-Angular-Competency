# Lifecycle Hooks

In this lab we'll give a course detail component a full life: it will load its course when it starts, run a timer while it's on screen, report when its view is ready, and clean up after itself when it's removed. We'll cover the constructor, `ngOnInit`, `ngAfterViewInit`, `ngOnDestroy`, `DestroyRef.onDestroy()`, and `setInterval`/`clearInterval`.

By the end, we'll be able to show and hide the detail and read its whole life story, in order, in the browser console.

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

Open <http://localhost:4200> and open the browser's dev tools (**F12**) on the **Console** tab. We'll be reading the console for the whole lab, so keep it visible next to the page.

## Where We're Starting From

The page shows a **Course Catalog** heading, a **Show / hide details** button, and a box saying "Details for course 102 go here."

- **`App`** (`src/app/app.ts`) holds a `courseId` and a `detailVisible` signal. The button flips the signal, and an `@if` in `app.html` shows or hides the detail.
- **`CourseDetail`** (`src/app/course-detail/`) takes the id as a required input and displays it. Nothing else yet.
- **`Catalog`** (`src/app/catalog.ts`) is a service holding two courses, with a `find(courseId)` method.

Click **Show / hide details** a few times. The box disappears and comes back. An `@if` doesn't hide a component: it **destroys** it when the condition turns false and creates a **new instance** when it turns true. That makes it the perfect place to watch a component's life from start to finish.

## Guided Walkthrough

### Step 1: The Constructor Runs First

Open `src/app/course-detail/course-detail.ts` and add a constructor to the class:

```typescript
constructor() {
  console.log('CourseDetail: constructor');
}
```

*Logging the moment the object is created.*

Save. The console shows `CourseDetail: constructor`. Click **Show / hide details** twice: hiding logs nothing, and showing logs it again, from a brand-new object.

The constructor runs when the object is created, before Angular has set its inputs. Let's prove it. Add a second line inside the constructor:

```typescript
console.log(this.courseId());
```

*Trying to read an input from the constructor.*

Save. The build fails:

```
NG8118: `courseId` is a required `input` and does not have a value in this context.
```

*Angular catches reads of a required input that can't have a value yet.*

Remove that line. The constructor is for wiring up dependencies with `inject()`. Starting work belongs in the next hook.

### Step 2: Load the Course in `ngOnInit`

`ngOnInit` runs once, after Angular has set the component's inputs for the first time. It's where a component starts doing things, such as loading its data.

Update the imports at the top of `course-detail.ts`:

```typescript
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Catalog } from '../catalog';
import { Course } from '../course';
```

Declare that the class implements the hook:

```typescript
export class CourseDetail implements OnInit {
```

*Declaring the hook. Angular finds `ngOnInit` by name either way, but with the interface, a typo like `ngOnInt` becomes a build error instead of a method that silently never runs.*

Below `courseId`, inject the service and add a signal for the course:

```typescript
private catalog = inject(Catalog);

protected course = signal<Course | undefined>(undefined);
```

*The course starts as `undefined`, because we can't look it up until the input has arrived.*

Then add the hook below the constructor:

```typescript
ngOnInit() {
  console.log(`CourseDetail: ngOnInit, courseId is ${this.courseId()}`);
  this.course.set(this.catalog.find(this.courseId()));
}
```

*Reading the input, which has a value by now, and loading the course.*

Finally, replace `course-detail.html`:

```html
<section>
  @if (course(); as course) {
    <h2>{{ course.title }}</h2>
    <p>Taught by {{ course.instructor }}. Seats left: {{ course.seatsLeft }}</p>
  }
</section>
```

*Rendering the course once it's loaded. `as course` names the value inside the block, where TypeScript knows it isn't `undefined`.*

Save. The box shows **TypeScript Deep Dive**, taught by Priya Raman, with 12 seats left, and the console reads:

```
CourseDetail: constructor
CourseDetail: ngOnInit, courseId is 102
```

*Construction first, then initialization with the inputs in place.*

### Step 3: Start a Timer

Let's have the detail count how long it's been open. Add another signal and a field to remember the timer by, below `course`:

```typescript
protected secondsOpen = signal(0);
private timerId = 0;
```

*The count to display, and the id `setInterval` will give us.*

At the end of `ngOnInit`, start the timer:

```typescript
this.timerId = setInterval(() => {
  this.secondsOpen.update((seconds) => seconds + 1);
  console.log('tick');
}, 1000);
```

*Adding one every second, and logging each tick so we can see the timer running.*

And show the count in `course-detail.html`, just before `</section>`:

```html
<p>Open for {{ secondsOpen() }} seconds</p>
```

Save. The count climbs once a second, and `tick` appears in the console to match.

### Step 4: Watch It Leak

Click **Show / hide details** to hide the detail, and keep watching the console.

`tick` keeps coming. The component is gone, but `setInterval` belongs to the browser, not to Angular, and nothing told the browser to stop. The interval's callback still refers to the component, so the destroyed object can't even be garbage-collected.

Now show and hide the detail a few more times. Each new instance starts another interval in its `ngOnInit`, and none of the old ones stop, so the ticks pile up: two per second, then three. This is a **memory leak**, and an app with one gets slower the longer it's used.

Reload the page to clear the leaked intervals before moving on.

### Step 5: Stop It in `ngOnDestroy`

`ngOnDestroy` runs once, just before Angular destroys the component. It's the place to undo anything the component started outside Angular.

Add `OnDestroy` to the `@angular/core` import and to the class declaration:

```typescript
export class CourseDetail implements OnInit, OnDestroy {
```

Then add the hook below `ngOnInit`:

```typescript
ngOnDestroy() {
  console.log('CourseDetail: ngOnDestroy');
  clearInterval(this.timerId);
}
```

*Stopping the interval by the id we saved when we started it.*

Save, then hide the detail. The console shows `CourseDetail: ngOnDestroy`, and the ticks **stop**. Show it again: a fresh constructor and `ngOnInit`, a count starting from 0, and exactly one tick per second. Hide and show it several times, then leave it hidden: the console stays silent.

The rule to take from this step: **anything a component starts outside Angular, it must stop when it's destroyed.**

### Step 6: Move the Cleanup to `DestroyRef`

Our setup lives in `ngOnInit`, our teardown in `ngOnDestroy`, and a `timerId` field exists only so one method can hand the id to the other. **`DestroyRef`** lets us register the cleanup right next to the setup instead.

Add `DestroyRef` to the `@angular/core` import, and inject it below `catalog`:

```typescript
private destroyRef = inject(DestroyRef);
```

*`DestroyRef` is injected like a service, from a field initializer.*

Delete the `timerId` field. In `ngOnInit`, replace the timer code with:

```typescript
const timerId = setInterval(() => {
  this.secondsOpen.update((seconds) => seconds + 1);
  console.log('tick');
}, 1000);

this.destroyRef.onDestroy(() => {
  clearInterval(timerId);
  console.log('CourseDetail: DestroyRef callback, timer stopped');
});
```

*Starting the timer, and registering the code that stops it, side by side.*

Finally, remove the `clearInterval` line from `ngOnDestroy`, leaving only its log.

Save, then hide the detail. The ticks stop, and the console shows the order the two run in:

```
CourseDetail: ngOnDestroy
CourseDetail: DestroyRef callback, timer stopped
```

*`DestroyRef` callbacks run just after `ngOnDestroy`.*

Both approaches work. `DestroyRef` keeps setup and teardown together, so it's hard to add one and forget the other, and `timerId` is now a local variable instead of a field.

### Step 7: Log When the View Is Ready

`ngAfterViewInit` runs once, after the component's template and its child components have been rendered: the first moment its DOM exists. Let's see the difference that makes.

Add `AfterViewInit` to the `@angular/core` import and to the class declaration:

```typescript
export class CourseDetail implements OnInit, AfterViewInit, OnDestroy {
```

Add the hook between `ngOnInit` and `ngOnDestroy`:

```typescript
ngAfterViewInit() {
  const heading = document.querySelector('app-course-detail h2');
  console.log(`CourseDetail: ngAfterViewInit, heading says "${heading?.textContent}"`);
}
```

*Asking the browser for the component's rendered `<h2>`.*

Save. The console shows `heading says "TypeScript Deep Dive"`: the heading exists.

Now copy the same two lines into the top of `ngOnInit`, changing the label to `ngOnInit heading says`, and save. In `ngOnInit` the heading is `undefined`, because the inputs are set but the template hasn't been rendered yet. Code that needs real elements, such as measuring one or focusing an input, belongs in `ngAfterViewInit`. Remove the two lines from `ngOnInit` again.

### Step 8: Hook Order Across Parent and Child

Last, let's see how a parent's hooks interleave with its child's. Open `src/app/app.ts`, add `AfterViewInit` and `OnInit` to the `@angular/core` import, and declare them:

```typescript
export class App implements OnInit, AfterViewInit {
```

Add to the class:

```typescript
constructor() {
  console.log('App: constructor');
}

ngOnInit() {
  console.log('App: ngOnInit');
}

ngAfterViewInit() {
  console.log('App: ngAfterViewInit');
}
```

*The same hooks, logged from the parent.*

Save and read the full sequence:

```
App: constructor
App: ngOnInit
CourseDetail: constructor
CourseDetail: ngOnInit, courseId is 102
CourseDetail: ngAfterViewInit, heading says "TypeScript Deep Dive"
App: ngAfterViewInit
```

*Initialization runs top-down; "view ready" runs bottom-up.*

The parent initializes first, because it has to exist before it can pass inputs to its child. But `App`'s `ngAfterViewInit` comes **last**: a view isn't finished until every child inside it has been rendered.

Hide and show the detail. Only `CourseDetail`'s hooks run; `App` stays alive the whole time, so its hooks don't run again. That's normal: plenty of components are never destroyed until the page closes.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: A Countdown That Stops Itself

Add a "Registration closes in N seconds" line to the detail that counts down from 10. When it reaches 0, it should say "Registration closed" and its interval should stop itself, with no more work every second. It must also stop if the detail is hidden before reaching 0. Check both cases with a log in the interval's callback: no logs after 0, and none after hiding.

### Exercise 2: Three Levels Deep

Generate an `instructor-note` component that takes the instructor's name as a required input and displays "Questions? Ask {name}." Place it inside `CourseDetail`'s template, under the course details, and give it the same constructor, `ngOnInit`, `ngAfterViewInit` and `ngOnDestroy` logs as the others.

Before saving, write down the order you expect all the creation logs to appear in, and the order of the destruction logs when the detail is hidden. Then save, show and hide the detail, and compare. Explain any difference from your prediction.

### Exercise 3: A Delayed Message

Show a "Need help choosing? Our advisors are online." message in the detail, but only once it has been open for 3 seconds. Use `setTimeout` to set a signal that the template reads, and use `clearTimeout` to cancel it if the detail is hidden first. Hide the detail within 3 seconds and use a log in the timeout's callback to confirm that it never runs.
