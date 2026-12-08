# Services

In this lab we'll fix two components that disagree about the same data by moving that data into a **service** they both use. We'll cover `ng generate service`, `@Service()`, `inject()`, a private writable signal exposed with `asReadonly()`, `computed()` in a service, and what happens when a component lists a service in its own `providers`.

By the end, a course list and an enrollment summary share one list of enrolled courses, and we'll have seen both why sharing works and how easily it breaks.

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

The page shows a **Course Catalog** heading, a **My Enrollments** box, and three courses, each with an **Enroll** button. There's a bug, and it's the point of the lab.

`App` renders two sibling components, with no parent-child relationship between them:

- **`CourseList`** (`src/app/course-list/`) lists the courses. Clicking **Enroll** adds the course to its own `enrolled` signal, and it shows "Courses enrolled" from that signal.
- **`EnrollmentSummary`** (`src/app/enrollment-summary/`) lists enrolled courses and totals their tuition, from *its own* `enrolled` signal.

Click **Enroll** on a course or two. "Courses enrolled" goes up, but My Enrollments still says "Not enrolled in any courses yet." Each component has its own copy of the same state, and the copies disagree.

## Guided Walkthrough

### Step 1: See the Duplication

Open `course-list.ts` and `enrollment-summary.ts` side by side. Both declare:

```typescript
protected enrolled = signal<Course[]>([]);
```

*Two separate signals in two separate objects. Nothing connects them.*

They look like the same state, but they're two signals that happen to share a name. When the list calls `update()`, only the list's copy changes.

We could connect them with inputs and outputs: move the list into `App`, have `CourseList` emit an event up to `App`, and have `App` pass the list down to `EnrollmentSummary`. With two siblings that's tolerable. With components further apart, every component in between would have to forward data it never uses. The enrolled courses don't belong to either component; they're shared state, and shared state belongs in a service.

### Step 2: Generate the Service

In a second terminal, from the lab's folder:

```bash
ng generate service enrollments
```

*Generating a service. The short form is `ng g s enrollments`.*

The CLI creates `src/app/enrollments.ts`:

```typescript
import { Service } from '@angular/core';

@Service()
export class Enrollments {}
```

*An empty service. `@Service()` makes it available for injection anywhere in the app.*

As the Components and Dependency Injection unit showed, `@Service()` means Angular creates **one instance** for the whole application, the first time something asks for it, and hands that same instance to everyone who asks. For a stateless service, that was an efficiency. For state, it's what makes sharing possible.

### Step 3: Move the State into the Service

Replace the contents of `enrollments.ts`:

```typescript
import { Service, signal } from '@angular/core';
import { Course } from './course';

@Service()
export class Enrollments {
  private enrolled = signal<Course[]>([]);

  readonly courses = this.enrolled.asReadonly();

  enroll(course: Course) {
    if (!this.isEnrolled(course.id)) {
      this.enrolled.update((courses) => [...courses, course]);
    }
  }

  isEnrolled(courseId: number) {
    return this.enrolled().some((course) => course.id === courseId);
  }
}
```

*The enrolled list, held privately, exposed read-only, and changed only through `enroll()`.*

Three decisions shape this class:

- **The writable signal is `private`.** Nothing outside the service can call `set()` or `update()` on it.
- **`courses` is a read-only view.** `asReadonly()` returns a signal that reads the same value but has no `set()` or `update()`. Components read the state through it.
- **Changes go through methods.** `enroll()` is the only way to add a course, which makes it the one place to enforce a rule: here, no enrolling in the same course twice. The starter allowed duplicates; the service won't.

Signals work in a service exactly as they do in a component. Anything that reads `courses()` in a template updates when the list changes.

### Step 4: Use the Service in the Course List

Now `CourseList` gives up its own state. In `course-list.ts`, change the `@angular/core` import to bring in `inject` instead of `signal`, and import the service:

```typescript
import { Component, inject } from '@angular/core';
import { Enrollments } from '../enrollments';
```

Delete the `enrolled` signal and the `enroll()` method, and inject the service in their place:

```typescript
protected enrollments = inject(Enrollments);
```

*Asking Angular for the app's one `Enrollments` instance.*

Update `course-list.html` to go through the service:

```html
<p>Courses enrolled: {{ enrollments.courses().length }}</p>
```

```html
<button (click)="enrollments.enroll(course)" [disabled]="enrollments.isEnrolled(course.id)">
  Enroll
</button>
```

*Reading the shared list, and enrolling through the service's method.*

`Enrollments` isn't in the component's `imports` array, and mustn't be. `imports` is for things a template uses: components, directives and pipes. A service is injected, not imported into the template.

Save. The list works as before, except that each **Enroll** button now disables once we've enrolled in that course: `isEnrolled()` reads the signal, so the binding follows it. My Enrollments is still stuck, because it still has its own copy.

### Step 5: Use the Same Service in the Summary

The summary's total tuition is derived from the enrolled list, so it belongs next to the list, in the service. Add `computed` to the import in `enrollments.ts`, and add below `courses`:

```typescript
readonly totalTuition = computed(() =>
  this.enrolled().reduce((total, course) => total + course.tuition, 0),
);
```

*A derived value in the service. It's read-only by nature and recalculates when the list changes.*

While we're here, add a method to drop a course:

```typescript
drop(courseId: number) {
  this.enrolled.update((courses) => courses.filter((course) => course.id !== courseId));
}
```

*Removing a course by producing a new array.*

Now replace the class body in `enrollment-summary.ts`, removing its own state:

```typescript
import { Component, inject } from '@angular/core';
import { Enrollments } from '../enrollments';
```

```typescript
export class EnrollmentSummary {
  protected enrollments = inject(Enrollments);
}
```

*The summary now owns nothing; it reads the shared state.*

And update `enrollment-summary.html`:

```html
<section>
  <h2>My Enrollments</h2>
  <ul>
    @for (course of enrollments.courses(); track course.id) {
      <li>{{ course.title }} <button (click)="enrollments.drop(course.id)">Drop</button></li>
    } @empty {
      <li>Not enrolled in any courses yet.</li>
    }
  </ul>
  <p>Total tuition: {{ enrollments.totalTuition() }}</p>
</section>
```

*Listing the shared courses, with a Drop button that calls the service.*

Save and enroll in Angular Foundations and TypeScript Deep Dive. Both components move together: "Courses enrolled: 2", both titles in My Enrollments, and "Total tuition: 2150". Click **Drop** next to Angular Foundations. It leaves the summary, the count drops to 1, the total to 950, and its **Enroll** button enables again in the list.

Nothing connects the two components except that both asked for `Enrollments` and Angular gave them the same object. One changes the signal through a method; the other reads it; Angular updates both templates. Neither component knows the other exists.

### Step 6: Confirm the State Is Read-Only

Let's check that the service really protects its state. In `enrollment-summary.ts`, add a method to the class:

```typescript
protected clearAll() {
  this.enrollments.courses.set([]);
}
```

*Trying to write through the read-only view.*

Save. The build fails with `TS2339: Property 'set' does not exist on type 'Signal<Course[]>'`. Change it to `this.enrollments.enrolled.set([])` and the build fails again, this time with `Property 'enrolled' is private and only accessible within class 'Enrollments'`.

The only way to change the enrolled list is one of the service's methods. If we wanted a "clear all" feature, it would be a `clear()` method on the service. Remove `clearAll()` before moving on.

### Step 7: Prove There's One Instance

Let's see the single instance rather than take it on faith. Add a constructor to the `Enrollments` class, temporarily:

```typescript
constructor() {
  console.log('Enrollments created');
}
```

*Logging each time Angular creates the service.*

Open the browser's dev tools (**F12**) on the **Console** tab and reload the page. Two components injected the service, but "Enrollments created" appears **once**: both got the same instance.

### Step 8: Break It with a Component-Level Provider

Where a service is provided decides how many instances exist. The Components and Dependency Injection unit described component-level providers; now that our service holds state, we can see what one does. Let's provide it a second time. In `enrollment-summary.ts`, add a `providers` array to the `@Component` decorator:

```typescript
@Component({
  imports: [],
  providers: [Enrollments],
  selector: 'app-enrollment-summary',
  styleUrl: './enrollment-summary.css',
  templateUrl: './enrollment-summary.html',
})
```

*Listing the service in the component's own `providers`.*

Save, reload, and look at the Console: "Enrollments created" now appears **twice**. Enroll in a course. The list's count goes up, and My Enrollments stays empty: we're back to the bug we started with.

A service in a component's `providers` is created **for that component**. When `EnrollmentSummary` calls `inject(Enrollments)`, Angular looks in the component's own providers first, finds one, and creates a new instance just for it, while `CourseList` still gets the app-wide one. That's useful when each component *should* have its own copy, such as two independent search panels. Added by mistake, it silently splits shared state, with no error.

Remove the `providers` line, and then the temporary constructor. The two components agree again.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: A Third Consumer

Generate an `enrollment-badge` component and place it next to the `<h1>` in `App`'s template. It should show "Enrolled: N", where N comes from a new `count` computed signal in the service. Enroll and drop courses and check that all three components stay in step.

### Exercise 2: Enforce a Limit

Students may enroll in at most two courses. Add the rule to the service: `enroll()` should refuse a third course, and a new `limitReached` computed signal should say whether the limit has been hit. Use it in `CourseList` to disable every **Enroll** button once the limit is reached, and to show a short message explaining why. Dropping a course should re-enable the buttons. Notice that the components needed no new logic of their own beyond reading `limitReached()`.

### Exercise 3: A Second Service

Generate a `wishlist` service with its own private signal of courses, a read-only view, and `add()` and `remove()` methods. Give each course a **Save for later** button that adds it to the wishlist, and show the saved titles in `EnrollmentSummary` under the enrollments. Confirm that the two services hold separate state, even though `CourseList` injects both.
