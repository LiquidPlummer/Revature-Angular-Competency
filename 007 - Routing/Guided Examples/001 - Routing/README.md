# Routing

This project is a course catalog with several pages: a course list that can be sorted, a page for each course with an **Enroll** button, a My Courses page, a help panel that can sit beside any page, and an admin section that requires logging in. Through it we'll explore how the Angular Router maps URLs to components, how links and route parameters work, how to navigate from code, how a guard protects a route, how child routes build a section with its own layout, and how a named outlet shows a second route beside the first.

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

Open `http://localhost:4200`. The address bar changes to `http://localhost:4200/courses`, and we see "Course Catalog", a nav bar with **Courses** in bold, and a list of five courses. Keep an eye on the address bar throughout; most of this walkthrough happens there.

The app's pages, and the components behind them:

```
/                       redirects to /courses
/courses                CourseList            features/courses/course-list/
/courses/:id            CourseDetail          features/courses/course-detail/
/my-courses             MyCourses             features/enrollments/my-courses/
/admin/…                AdminLayout + child   features/admin/   (guarded)
…(aside:help)           Help                  features/help/    (named outlet, beside any page)
/login                  Login                 features/session/login/
anything else           NotFound              not-found/
```

*The route map. Three services hold the app's state: `Catalog`, `Enrollments` and `Session`.*

---

## Overview

A single-page app still has pages. The **Angular Router** maps URL paths to components: routes are registered with `provideRouter()` and matched in order, first match winning, and the matched component renders in a `<router-outlet>` while everything around the outlet stays. Moving between pages swaps components in the browser rather than loading a new document, so navigation is fast and application state survives, as long as links use `routerLink`; a plain `href` reloads the whole app. With `withComponentInputBinding()`, route and query parameters arrive as component inputs, always as strings, and because the router reuses a component when only its parameter changes, values derived from them belong in `computed()`. `Router.navigate()` handles navigation that follows logic rather than a click on a link. A **guard** is a function that runs before a route's component is created and allows the navigation, blocks it or redirects it; guards improve the experience, but only the server can enforce security. **Child routes** render inside a parent component's own outlet, and a guard on the parent covers every child. A **named outlet** shows a second route beside the primary one, with its own part of the URL.

---

## Routes and the Outlet

A single-page application still needs multiple pages from the user's point of view: distinct URLs, working back and forward buttons, links that can be bookmarked. The **Angular Router** provides them without the browser ever reloading. When the user follows a link, the router matches the new URL against a list of routes, destroys the component for the old page, creates the one for the new page, and updates the address bar. No request goes to the server, so state held in services survives every navigation.

The list of **routes** lives in `src/app/app.routes.ts`:

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: 'my-courses', component: MyCourses },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'courses', pathMatch: 'full' },
      { path: 'courses', component: ManageCourses },
      { path: 'instructors', component: ManageInstructors },
    ],
  },
  { path: 'help', component: Help, outlet: 'aside' },
  { path: 'login', component: Login },
  { path: '**', component: NotFound },
];
```

*Every route in the app. Each maps a path to what should render for it.*

Paths are written without a leading slash: `'courses'` matches `/courses`. Routes are matched **in order, and the first match wins**. We'll come back to each kind of entry as the app reaches it.

`src/app/app.config.ts` registers the routes with **`provideRouter()`**:

```typescript
provideRouter(routes, withComponentInputBinding())
```

*Making the routes available to the app. `withComponentInputBinding()` delivers URL values to components as inputs, as we'll see on the detail page.*

Where does the routed component appear? `src/app/app.html` holds the answer:

```html
<h1>Course Catalog</h1>

<nav>
  <a routerLink="/courses" routerLinkActive="active" ariaCurrentWhenActive="page">Courses</a>
  ...
</nav>

<div class="page">
  <main>
    <router-outlet />
  </main>
  <router-outlet name="aside" />
</div>
```

*The heading and nav stay on screen; the routed component appears at `<router-outlet>`. The second outlet is for the help panel, at the end of this walkthrough.*

**`<router-outlet>`** is a placeholder. The router inserts the current page's component right after it, and everything else in the template stays put.

**Try it:** open the dev tools (**F12**) on the **Elements** tab and expand `<app-root>`. After `<router-outlet>` there's an `<app-course-list>`. Click **My Courses**: `<app-course-list>` is replaced by `<app-my-courses>`, and the `<h1>` and `<nav>` are untouched.

---

## Links and the Active Page

The nav uses **`routerLink`** instead of `href`. The router handles the click itself, so there's no reload. It also writes a real `href` onto the `<a>`, so the link still behaves like a link: hover over **Courses** and the browser's status bar shows the URL, and middle-clicking opens it in a new tab. A plain `href="/courses"` would also reach the page, but by reloading the whole app and losing everything in memory.

**`routerLinkActive="active"`** adds the `active` class to a link while its route is active; `app.css` makes it bold. A link counts as active when the current URL **starts with** its path, which is why **Courses** stays bold on `/courses/101` as well. `ariaCurrentWhenActive="page"` adds `aria-current="page"` to the active link, which tells screen readers which page we're on.

**Try it:** in the Elements tab, select the **Courses** link and notice `class="active"` and `aria-current="page"`. Click **My Courses** and watch both move to the My Courses link.

`RouterLink`, `RouterLinkActive` and `RouterOutlet` are directives, so `App` imports them like any other:

```typescript
@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  ...
```

*From `app.ts`.*

**Try it:** in `features/courses/course-list/course-list.ts`, remove `RouterLink` from `imports` and save. The course titles turn into plain text: the `<a>` elements have no `href`, and clicking them does nothing, with no error, because without the directive `routerLink` is just an unknown attribute. Put it back.

---

## Redirects and the Not-Found Page

We opened `/` and ended up at `/courses`. That's the first route:

```typescript
{ path: '', redirectTo: 'courses', pathMatch: 'full' },
```

*A redirect route, sending the empty path to the course list.*

**`pathMatch: 'full'`** means "only when the whole URL is empty". Every URL *starts with* the empty string, so without it this redirect would match everything; Angular refuses that configuration outright.

**Try it:** remove `pathMatch: 'full'` and save. The page goes blank, and the console shows `NG04014: Invalid configuration of route '{path: "", redirectTo: "courses"}': please provide 'pathMatch'`. Put it back.

The last route, `**`, is the **wildcard**: it matches any URL no earlier route matched, and renders `NotFound`.

**Try it:** change the address bar to `http://localhost:4200/nothing/here` and press Enter. We get "Page Not Found" with a link back to the courses. (Typing a URL loads the app afresh, so the dev server returns `index.html` for any path. A production host needs the same fallback, as the CLI and Hello World unit described.)

Because the first match wins, the wildcard must be last. **Try it:** move the `**` line to the top of the array and save. Every page, including `/courses`, now says "Page Not Found". Move it back.

---

## Query Parameters: Sorting the List

Above the list, click **Title**. The URL becomes `/courses?sort=title` and the list is alphabetical. Click **Start date** and the `?sort=title` disappears.

The part after `?` is a **query parameter**: optional data that refines a page rather than identifying it. Because the sort order is in the URL, a sorted list can be bookmarked or shared, and **Back** returns to the previous order. The links set it with a `[queryParams]` binding, in `course-list.html`:

```html
<a routerLink="/courses">Start date</a> |
<a routerLink="/courses" [queryParams]="{ sort: 'title' }">Title</a>
```

*Two links to the same page, one with a query parameter.*

With component input binding, a query parameter arrives as an **input** with the same name. In `course-list.ts`:

```typescript
sort = input<string>();

protected courses = computed(() => {
  const courses = this.catalog.courses();
  if (this.sort() === 'title') {
    return [...courses].sort((a, b) => a.title.localeCompare(b.title));
  }
  return courses;
});
```

*`sort` is `'title'` or `undefined`, and the list is derived from it.*

The input is optional, declared with `input()`, because the URL may not have it. When the parameter is removed, the router sets the input back to `undefined`. The sort copies the array first, because the catalog's array belongs to the service.

---

## Route Parameters: The Detail Page

Each title is a link built from data:

```html
<a [routerLink]="['/courses', course.id]">{{ course.title }}</a>
```

*An array of URL segments. For course 101, this produces `/courses/101`.*

Click **Angular Foundations**. The URL is `/courses/101`, which matches `courses/:id`. The colon makes `:id` a **route parameter**: it matches any single segment and captures it.

`CourseDetail` receives it as an input, in `features/courses/course-detail/course-detail.ts`:

```typescript
id = input.required<string>();

protected course = computed(() => this.catalog.find(Number(this.id())));
protected nextId = computed(() => Number(this.id()) + 1);
```

*The `:id` parameter as a required input, and the course derived from it.*

Two details matter:

- **Everything from a URL is a string.** `id()` is `'101'`, so it's converted with `Number()` before comparing with the numeric ids in the catalog.
- **The router reuses the component when only a parameter changes.**

**Try it:** with the Console tab open, the visit to course 101 logged `CourseDetail created`. Now click **Next course**. The URL becomes `/courses/102` and TypeScript Deep Dive appears, but nothing new is logged: the same `CourseDetail` instance stayed on screen, and only its `id` input changed. That's why `course` is a `computed()`. Code that looked the course up once, in the constructor or `ngOnInit`, would still show course 101.

Keep clicking **Next course** past the last course. At `/courses/106` the route still matches, since `:id` accepts any segment, but `find()` returns `undefined`, and the template's `@else` branch says "No course 106". A route parameter doesn't guarantee the data exists, so the component handles that case itself.

---

## Navigating from Code: Enrolling

On a course page, click **Enroll**. We land on `/my-courses`, with the course listed. That navigation came from code, in `course-detail.ts`:

```typescript
private router = inject(Router);

protected enroll(course: Course) {
  this.enrollments.enroll(course);
  this.router.navigate(['/my-courses']);
}
```

*Enrolling, then navigating with the `Router` service.*

**`Router.navigate()`** takes the same array of segments as `routerLink`. It's for navigation that follows logic: after enrolling, after logging in, after saving. Anything the user simply clicks to go somewhere should stay a `routerLink`, so it keeps working as a real link.

Notice that the enrollment survived the navigation. `MyCourses` reads it from the `Enrollments` service, which lives as long as the app does; only the page components were swapped.

---

## Guarding the Admin Section

Click **Admin**. Instead of the admin page, we land on `/login?returnUrl=%2Fadmin%2Fcourses`, with "Log in to continue to /admin/courses."

A **route guard** did that. It's a function the router calls before completing a navigation, in `features/session/admin-guard.ts`:

```typescript
export const adminGuard: CanActivateFn = (route, state) => {
  const session = inject(Session);
  const router = inject(Router);

  if (session.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
```

*Letting logged-in users through, and redirecting everyone else to the login page with a way back.*

The route opts in with `canActivate: [adminGuard]`. Guards run **before** the target component is created, so a blocked user never sees the admin page flash on screen. A few things to notice:

- **Any function matching `CanActivateFn` is a guard.** This one was generated with `ng generate guard`, but it could equally live next to the `Session` service or be written as a `function` declaration. The router only cares about the signature.
- **`inject()` works inside it**, because Angular calls guards in an injection context.
- **It returns one of three things:** `true` to continue, `false` to cancel, or a **`UrlTree`** to redirect. `router.createUrlTree()` builds one from the same segments as `navigate()`.
- **`state.url` is where the user was going**, here `/admin/courses`, after the admin section's own redirect. The guard passes it along as a query parameter.

The login page receives `returnUrl` as an input, just like `sort`, in `features/session/login/login.ts`:

```typescript
returnUrl = input<string>();

protected logIn() {
  this.session.logIn();
  this.router.navigateByUrl(this.returnUrl() ?? '/');
}
```

*After logging in, going back to the page the user asked for. `navigateByUrl()` takes a complete URL string.*

**Try it:** click **Log in**. We land on `/admin/courses`, where we were trying to go. Without `returnUrl`, the user would land on the home page and have to find their way back.

**Try it:** in `admin-guard.ts`, replace the `return router.createUrlTree(…)` line with `return false;`. Save, click **Log out** if it's showing, and click **Admin**. Nothing happens: the URL doesn't change and no message appears. To the user, the link looks broken. That's why a guard should almost always redirect. Restore the line.

### Guards Are UX, Not Security

Log in, open the admin section, then click **Log out**. We're still looking at the admin page. A guard runs only when the router navigates; it doesn't watch the session afterward. Click **Courses**, then **Admin** again, and now the guard redirects us.

That's a reminder of what guards are for. Everything here runs in the browser, in code the user can read and change in the dev tools. A guard keeps legitimate users away from pages they can't use, sends them somewhere useful, and documents the requirement in the route configuration. It doesn't protect any data: the server behind the app has to check permissions on every request, because anyone can call it without going through our routes at all. **The guard hides the door; the server has to lock it.**

> **In older code:** guards are classes decorated with `@Injectable()` that implement the `CanActivate` interface, with a `canActivate(route, state)` method, and the class itself goes in the route's `canActivate` array. They're deprecated; a functional guard does the same job in a single function.

---

## Child Routes: The Admin Layout

The admin section has a sidebar with **Courses** and **Instructors**, and the sidebar stays put as we move between them. That's built with **child routes**, on the `admin` route in `app.routes.ts`:

```typescript
{
  path: 'admin',
  component: AdminLayout,
  canActivate: [adminGuard],
  children: [
    { path: '', redirectTo: 'courses', pathMatch: 'full' },
    { path: 'courses', component: ManageCourses },
    { path: 'instructors', component: ManageInstructors },
  ],
},
```

*`AdminLayout` renders for every admin URL; one of its children renders inside it.*

A child's path is added to its parent's, so `courses` here means `/admin/courses`. `AdminLayout`'s template has its own outlet:

```html
<aside>
  <a routerLink="courses" routerLinkActive="active">Courses</a>
  <a routerLink="instructors" routerLinkActive="active">Instructors</a>
</aside>
<section>
  <router-outlet />
</section>
```

*From `admin-layout.html`. The sidebar stays; the child page changes.*

The sidebar links have no leading slash, so they're **relative** to the layout's route, `/admin`: `instructors` means `/admin/instructors`. The child redirect sends plain `/admin` to `/admin/courses`.

**Try it:** while logged in, click **Instructors** in the sidebar. The URL is `/admin/instructors`, the sidebar stays, and only the content beside it changes. The guard on the parent `admin` route covers both children; neither needs its own.

---

## Named Outlets: The Help Panel

Click **Help** in the nav. Instead of replacing the course list, the help text opens in a panel **beside** it, and the URL becomes `/courses(aside:help)`.

Up to now every page has gone into the same outlet, the **primary** outlet. A template can have more than one, as long as the others have names. `app.html` has a second one, named `aside`:

```html
<router-outlet name="aside" />
```

*A **named outlet**. Only routes that ask for it render here.*

The help route asks for it with `outlet`, in `app.routes.ts`:

```typescript
{ path: 'help', component: Help, outlet: 'aside' },
```

*A route for the `aside` outlet. Without `outlet`, a route belongs to the primary outlet.*

Each outlet has its own part of the URL. The primary route is the usual path, and a named outlet's route follows in parentheses, as `outlet:path`. So `/courses(aside:help)` means "`courses` in the primary outlet, `help` in `aside`".

A plain path can't express that, so the nav link passes an **`outlets`** object instead:

```html
<a [routerLink]="['/', { outlets: { aside: ['help'] } }]" routerLinkActive="active">Help</a>
```

*From `app.html`. Each key names an outlet, and its value is the segments to show there.*

The link changes only the outlets it names. **Try it:** with the panel open, hover over **My Courses**: the status bar shows `/my-courses(aside:help)`. Click it, and the page changes while the help panel stays. Click a course and then **Next course**: the panel is still there. A named outlet's route lives alongside the primary route rather than being part of it.

The **Close** link in `help.html` sets the outlet to `null`, which removes its route:

```html
<a [routerLink]="['/', { outlets: { aside: null } }]">Close</a>
```

*Clearing the `aside` outlet. The primary route is untouched.*

**Try it:** click **Close**. The panel disappears and the `(aside:help)` part leaves the URL.

**Try it:** change the address bar to `http://localhost:4200/help` and press Enter. We get "Page Not Found": `help` now belongs to the `aside` outlet, and the primary outlet has no `help` route, so the wildcard catches it. The wildcard only covers the primary outlet, though. Change the address bar to `http://localhost:4200/courses(aside:nothing)` and nothing appears below the nav, with `NG04002: Cannot match any routes. URL Segment: 'nothing'` in the console.

Named outlets suit content that sits beside the page rather than replacing it: a help or chat panel, a detail pane next to a list, a popup that should survive a refresh. Most pages need only the primary outlet.

---

## Key Takeaways

- Routes map paths to components, are matched in order with the first match winning, and are registered with `provideRouter()`. `<router-outlet>` marks where the routed component appears.
- `routerLink` navigates without reloading and keeps links behaving like links; `routerLinkActive` highlights the current page.
- A redirect from the empty path needs `pathMatch: 'full'`; the `**` wildcard goes last and renders a not-found page.
- With `withComponentInputBinding()`, route and query parameters arrive as inputs, always as strings. The router reuses a component when only its parameter changes, so derive data with `computed()`.
- `Router.navigate()` and `navigateByUrl()` navigate from code, for navigation that follows logic.
- A functional guard returns `true`, `false` or a `UrlTree`, and runs before the component is created. Prefer redirecting, with a way back. Guards are UX, not security.
- Child routes render inside a parent component's own `<router-outlet>`.
- A named outlet (`<router-outlet name="…">`) shows a route marked with `outlet:` beside the primary one. Its part of the URL appears in parentheses, survives primary navigation, and is opened and closed with an `outlets` object in the link.
