# Routing

In this lab we'll turn a single-page course catalog into an app with real pages and URLs. We'll cover `provideRouter()`, the routes array, `<router-outlet>`, `routerLink` and `routerLinkActive`, a route with an `:id` parameter, navigating from code with `Router.navigate()`, and redirect and wildcard routes.

By the end, the course list and each course's details will be separate pages, with a nav bar that highlights where we are and a not-found page for addresses that don't exist.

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

Open <http://localhost:4200>, and open the browser's dev tools (**F12**) on the **Console** tab. Keep an eye on the address bar as we work: it's what we're changing.

## Where We're Starting From

The page shows a **Course Catalog** heading, a box listing four courses, and below it a box with the details of Angular Foundations. Everything is on one page, and the address bar never changes.

- **`Catalog`** (`src/app/catalog.ts`) is a service holding the courses in a signal, with a `find(courseId)` method.
- **`CourseList`** (`src/app/course-list/`) lists the course titles.
- **`CourseDetail`** (`src/app/course-detail/`) shows one course. It has a required `id` input, a string, and looks the course up with a `computed()`. If no course has that id, it says so.
- **`App`** stacks the two, passing the detail a fixed id with `<app-course-detail id="101" />`.

The detail can only ever show course 101. To show any course, the id needs to come from somewhere the user controls. That's what routing gives us: the URL.

## Guided Walkthrough

### Step 1: Find the Router's Setup

Open `src/app/app.config.ts`:

```typescript
providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
```

*The router, switched on for the whole application.*

`ng new` adds **`provideRouter()`** to every new project, along with `src/app/app.routes.ts`:

```typescript
export const routes: Routes = [];
```

*An empty list of routes.*

The router is running, but with no routes it has nothing to do. Most of this lab happens in this file.

### Step 2: Define the Routes

A **route** maps a URL path to the component that should render for it. Replace the contents of `app.routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { CourseDetail } from './course-detail/course-detail';
import { CourseList } from './course-list/course-list';

export const routes: Routes = [
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
];
```

*Two routes: the list at `/courses`, and a detail page for any course.*

Paths have **no leading slash**: `'courses'` matches `/courses`. The colon in `'courses/:id'` makes `:id` a **route parameter**. It matches any single segment, so `/courses/101` and `/courses/abc` both match, and the router remembers the value under the name `id`.

Save. Nothing changes on screen yet, because nothing shows the router's choice.

### Step 3: Add the Router Outlet

**`<router-outlet>`** marks where the router renders the component for the current URL. `App` will stop placing the two components itself.

Replace `src/app/app.ts`:

```typescript
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
```

*`App` now imports the outlet instead of the two components.*

And replace `src/app/app.html`:

```html
<h1>Course Catalog</h1>

<router-outlet />
```

*A heading that's always shown, and a slot for the current page.*

Save. The page shows only the heading: we're at `/`, and no route matches the empty path. Change the address bar to <http://localhost:4200/courses> and press Enter. The course list appears below the heading.

`App` is now a **shell**: whatever surrounds the outlet appears on every page, and the outlet's contents depend on the URL.

### Step 4: Redirect the Empty Path

Nobody should land on an empty page. A **redirect route** sends `/` to `/courses`. Add it as the first entry in the routes array:

```typescript
{ path: '', redirectTo: 'courses', pathMatch: 'full' },
```

*Sending the app's root to the course list.*

Save and open <http://localhost:4200>. The address bar changes to `/courses` on its own.

`pathMatch: 'full'` means "only when the whole URL is empty". Let's see why it's needed: remove it and save. The page goes blank, and the console shows:

```
NG04014: Invalid configuration of route '{path: "", redirectTo: "courses"}': please provide 'pathMatch'.
```

*Every URL starts with the empty string, so without `pathMatch: 'full'` this redirect would match everything.*

Put `pathMatch: 'full'` back.

### Step 5: Link to Each Course

Users shouldn't have to type URLs. In `src/app/course-list/course-list.ts`, import `RouterLink`:

```typescript
import { RouterLink } from '@angular/router';
```

```typescript
imports: [RouterLink],
```

Then turn each title into a link, in `course-list.html`:

```html
<li>
  <a [routerLink]="['/courses', course.id]">{{ course.title }}</a>
</li>
```

*Building each course's URL from its id. For course 102, the array becomes `/courses/102`.*

**`routerLink`** tells the router to handle the click itself, without reloading the page. Bound with square brackets to an array, it builds the URL from segments, encoding each one. On an `<a>`, it also writes a real `href`: hover over a title and the browser shows the URL, and middle-clicking opens it in a new tab. A plain `href="/courses/102"` would reach the page too, but by reloading the entire app.

Save and click **TypeScript Deep Dive**. The URL changes to `/courses/102`, but the page is empty below the heading, and the console shows:

```
NG0950: Input "id" is required but no value is available yet.
```

*The detail page needs an `id`, and nothing is providing one.*

In the starter, `App` passed `id="101"`. Now the router creates `CourseDetail`, and it doesn't pass the route parameter on yet.

### Step 6: Receive the Parameter as an Input

The router can set route parameters as component inputs. In `app.config.ts`, add `withComponentInputBinding` to the import from `@angular/router`, and pass it to `provideRouter()`:

```typescript
provideRouter(routes, withComponentInputBinding()),
```

*Letting the router set any input whose name matches a route parameter.*

Save and click a title again. The detail page shows the right course. `CourseDetail` didn't change at all: its `id` input is now set by the router from the `:id` segment, instead of by `App`.

Look at how the component uses it:

```typescript
id = input.required<string>();

protected course = computed(() => this.catalog.find(Number(this.id())));
```

*From `course-detail.ts`.*

- **`id` is a `string`.** Everything in a URL is text, so it's converted with `Number()` before comparing with the numeric ids. Without the conversion, `'102' === 102` would be false and no course would ever match.
- **`course` is a `computed()`.** When only the parameter changes, for example going from one course's page straight to another's, the router keeps the same component and updates its input. A `computed()` follows the input wherever it goes.

Now try <http://localhost:4200/courses/999>. The route matches, since `:id` accepts any segment, but no course has that id, and the page says "No course 999".

A detail page needs a way back. Add `RouterLink` to `CourseDetail`'s imports as we did in Step 5, and add a link just before `</section>` in `course-detail.html`:

```html
<a routerLink="/courses">Back to all courses</a>
```

*A fixed link needs no brackets: `routerLink` takes the path as a plain string.*

### Step 7: A Nav Bar That Shows Where We Are

Let's give every page a nav bar. In `app.ts`, import `RouterLink` and `RouterLinkActive` as well:

```typescript
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
```

```typescript
imports: [RouterLink, RouterLinkActive, RouterOutlet],
```

In `app.html`, add the nav between the heading and the outlet:

```html
<nav>
  <a routerLink="/courses" routerLinkActive="active">All courses</a> |
  <a routerLink="/courses/101" routerLinkActive="active">Featured course</a>
</nav>
```

*Two links, each getting the `active` class while its route is active.*

And make the active link stand out, in `app.css`:

```css
.active {
  font-weight: bold;
}
```

Save. On the course list, **All courses** is bold. Click **Featured course**: now *both* links are bold.

**`routerLinkActive`** adds its class when the current URL **starts with** the link's path, and `/courses/101` starts with `/courses`. Often that's what we want: a section's link stays highlighted on its sub-pages. Here it's confusing, so let's make **All courses** match only its exact URL:

```html
<a routerLink="/courses" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
  All courses
</a>
```

*Highlighting this link only when the URL is exactly `/courses`.*

Save and click **Featured course**. Only that link is bold. Click another course's title: no link is bold, which is accurate, since we're on a page neither link points to.

### Step 8: Navigate from Code

Links cover anything the user clicks to go somewhere. Sometimes, though, the destination is decided by code. Let's add a **Surprise me** button that opens a random course.

In `course-list.ts`, add `Router` to the import from `@angular/router`, and inject it below `catalog`:

```typescript
private router = inject(Router);
```

Add a method to the class:

```typescript
protected surpriseMe() {
  const courses = this.catalog.courses();
  const course = courses[Math.floor(Math.random() * courses.length)];
  this.router.navigate(['/courses', course.id]);
}
```

*Picking a course at random, then navigating to its page.*

And a button in `course-list.html`, just after `</ul>`:

```html
<button (click)="surpriseMe()">Surprise me</button>
```

Save and click **Surprise me** a few times, using **All courses** to get back. Each click lands on a course's page, chosen at random.

**`Router.navigate()`** takes the same array of segments as `[routerLink]`. Use it when navigation follows logic: after saving, after logging in, or, as here, when code picks the destination. Anything the user simply clicks to go to a known page should stay a link, so it keeps working as a link.

### Step 9: A Not-Found Page

Try <http://localhost:4200/nonsense>. The page is blank below the nav, and the console shows `NG04002: Cannot match any routes. URL Segment: 'nonsense'`. To a user, the app just looks broken.

Generate a component for that case:

```bash
ng generate component not-found
```

*Generating the not-found page.*

Give it a message and a way out. In `src/app/not-found/not-found.ts`, add `RouterLink` to the imports, then replace `not-found.html`:

```html
<section>
  <h2>Page not found</h2>
  <p>There's no page at this address.</p>
  <a routerLink="/courses">Browse the courses</a>
</section>
```

*A not-found page that sends the user somewhere useful.*

Now add a **wildcard route** as the **last** entry in `app.routes.ts`, importing `NotFound` at the top:

```typescript
{ path: '**', component: NotFound },
```

*Matching any URL that no earlier route matched.*

Save and try `/nonsense` again, then `/some/deeper/path`. Both show the not-found page, and **Browse the courses** takes us back.

The router checks routes **in order and stops at the first match**. `**` matches everything, so it must be last. Move it to the top of the array and save: every page, including the course list, now says "Page not found". Move it back to the end.

The finished routes:

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: '**', component: NotFound },
];
```

*A redirect first, the pages in the middle, the wildcard last.*

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: Previous and Next

Add **Previous** and **Next** links to the course detail page, going to the course whose id is one lower or one higher. Add a constructor to `CourseDetail` that logs a message, then click **Next** a few times and watch the console. Work out from what you see why `course` had to be a `computed()` rather than a value looked up once.

### Exercise 2: An Instructors Page

Add an `/instructors` page listing each instructor's name, where each name links to `/instructors/:name`. That page shows the instructor's name and the titles of the courses they teach, found through the `Catalog` service. Add an **Instructors** link to the nav bar that stays highlighted on any instructor's page. An instructor with no courses, or a name that doesn't exist, should get a sensible message rather than an empty page.

### Exercise 3: Route Order

Add a `courses/featured` route that redirects to `/courses/101`, and point the nav's **Featured course** link at `/courses/featured`, so the featured course can be changed in one place. Place the new route *after* `courses/:id` first, click **Featured course**, and explain what you see. Then fix it by changing only the order of the routes, and write a one-line comment in `app.routes.ts` stating the rule.
