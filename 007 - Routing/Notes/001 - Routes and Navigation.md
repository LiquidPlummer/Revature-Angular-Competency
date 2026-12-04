# Routes and Navigation

A single-page application still needs multiple pages from the user's point of view: distinct URLs, working back and forward buttons, and links people can bookmark and share. The **Angular Router** provides all of that without the browser ever reloading the page.

When the user follows a link, the router intercepts it, matches the new URL against a list of routes, destroys the component for the old page, creates the one for the new page, and updates the address bar. There's no request to the server and no reload, so application state, such as a service holding the user's enrollments, survives the navigation. The URL still behaves normally: back and forward work, and the URL can be copied and shared.

---

## Defining Routes

A **route** maps a URL path to the component that should render for it. The CLI creates `app.routes.ts` with an empty array; we fill it in:

```typescript
import { Routes } from '@angular/router';
import { CourseDetail } from './courses/course-detail/course-detail';
import { CourseList } from './courses/course-list/course-list';
import { MyCourses } from './my-courses/my-courses';

export const routes: Routes = [
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: 'my-courses', component: MyCourses },
];
```

*The route configuration. Each entry maps a path to the component that renders for it.*

Paths are written **without a leading slash**: `path: 'courses'` matches `/courses`. Routes are matched **in order, and the first match wins**, which matters once we add a catch-all route.

The array is registered with **`provideRouter()`** in `app.config.ts`, which the CLI also sets up:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};
```

*Making the router and its routes available to the whole application.*

---

## Where Pages Appear: `<router-outlet>`

The routes say which component to show; **`<router-outlet>`** says where. It's a placeholder in a template, usually the root component's:

```html
<h1>Course Catalog</h1>

<nav>
  <a routerLink="/courses">Courses</a>
  <a routerLink="/my-courses">My Courses</a>
</nav>

<router-outlet />
```

*A layout whose heading and nav stay put while the routed component changes.*

Everything outside the outlet is rendered once and stays on screen. Navigation swaps only the component in the outlet, which is inserted just after the `<router-outlet>` element. The root component imports what its template uses:

```typescript
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
```

*The router's outlet and link directives, imported like any other directive.*

---

## Links: `routerLink` and `routerLinkActive`

**`routerLink`** turns an element into a link the router handles. On an `<a>`, it also writes a real `href`, so middle-click, "open in new tab" and screen readers all behave as they would for any link.

A plain `href="/courses"` would also reach the page, but as a full browser navigation: the browser discards the page, downloads the app again, and starts from scratch, losing everything in memory. Use `href` only for links that leave the app.

Like any directive, `routerLink` only works if it's imported. A component that forgets `RouterLink` in its `imports` renders the `<a>` with no `href` at all, and clicking it does nothing, with no error.

To build a link from data, bind `routerLink` to an array of **segments**:

```html
@for (course of catalog.courses(); track course.id) {
  <a [routerLink]="['/courses', course.id]">{{ course.title }}</a>
}
```

*Building `/courses/101`, `/courses/102` and so on. The router encodes each segment.*

**`routerLinkActive`** adds a CSS class to a link while its route is active, which is how a nav bar highlights the current page:

```html
<a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
<a routerLink="/courses" routerLinkActive="active" ariaCurrentWhenActive="page">Courses</a>
```

*Highlighting the current page's link, and telling screen readers which link it is.*

By default, a link is active when the current URL **starts with** its path, so Courses stays highlighted on `/courses/101`, which is usually what we want. The home link needs `exact: true`, because every URL starts with `/`. `ariaCurrentWhenActive="page"` adds `aria-current="page"` to the active link for assistive technology.

---

## Route Parameters

A colon in a path marks a **route parameter**: `courses/:id` matches `/courses/101`, `/courses/abc`, and any other single segment. The detail component needs to read it.

The simplest way is **component input binding**, enabled with `withComponentInputBinding()`:

```typescript
provideRouter(routes, withComponentInputBinding())
```

*Letting the router set route parameters as component inputs.*

The router then sets any input whose name matches a parameter:

```typescript
export class CourseDetail {
  id = input.required<string>();

  private catalog = inject(Catalog);
  protected course = computed(() => this.catalog.find(Number(this.id())));
}
```

*Receiving `:id` as a signal input, and deriving the course from it.*

Two details matter here:

- **Everything from a URL is a string.** `id` is `'101'`, not `101`, so it's converted with `Number()` before comparing it with a numeric id.
- **The router reuses the component** when only a parameter changes. Navigating from `/courses/101` to `/courses/102` keeps the same `CourseDetail` instance: the constructor and `ngOnInit` don't run again, but the `id` input updates. That's why `course` is a `computed()` rather than a value set once in `ngOnInit`. As the Lifecycle and Change Detection unit put it, a value derived from an input belongs in a `computed()`, which stays correct for every future value.

The router also offers the current route as a service, `ActivatedRoute`. Its `snapshot` holds the parameters at the moment it's read, as in `inject(ActivatedRoute).snapshot.paramMap.get('id')`. Read once in `ngOnInit`, that's exactly the bug the reuse causes: the page keeps showing course 101 after the URL changes to 102. `ActivatedRoute` also exposes parameters as observables, which we'll meet in the HttpClient unit; for reading parameters, input binding is simpler.

---

## Query Parameters

**Query parameters** are the optional part of a URL after the `?`, as in `/courses?sort=title`. They suit data that refines a page rather than identifying it: a sort order, a filter, a page number. Because they're in the URL, a sorted view can be bookmarked and shared.

Links set them with a separate binding:

```html
<a routerLink="/courses" [queryParams]="{ sort: 'title' }">Sort by title</a>
```

*Producing `/courses?sort=title`.*

With component input binding, a query parameter also arrives as an input of the same name. It's optional, so it's declared with `input()` and may be `undefined`:

```typescript
export class CourseList {
  sort = input<string>();
}
```

*Reading `?sort=` as an input. Without the query parameter, the input is `undefined`.*

---

## Navigating in Code with `Router`

Links cover anything the user clicks. When navigation follows logic, such as moving to the user's course list after they enroll, inject the **`Router`** service and call `navigate()`:

```typescript
export class CourseDetail {
  private router = inject(Router);
  private enrollments = inject(Enrollments);

  protected enroll(course: Course) {
    this.enrollments.enroll(course);
    this.router.navigate(['/my-courses']);
  }
}
```

*Enrolling, then sending the user to their courses.*

`navigate()` takes the same array of segments as `routerLink`, with query parameters as an option: `this.router.navigate(['/courses'], { queryParams: { sort: 'title' } })`. It returns a Promise that resolves to `false` if the navigation was blocked, which matters in the Route Guards topic.

Keep `routerLink` for anything clickable, though. A `<button (click)>` that navigates looks the same but has no `href`, so the user can't open it in a new tab, and assistive technology announces it as a button rather than a link.

---

## Redirects and the Wildcard Route

A **redirect route** sends one URL to another. The most common sends the empty path, the app's root, to a real page:

```typescript
{ path: '', redirectTo: 'courses', pathMatch: 'full' },
```

*Sending `/` to `/courses`.*

`pathMatch: 'full'` means "only when the whole URL is empty". Without it, an empty-path redirect would match the start of every URL, so Angular refuses the configuration at startup with `NG04014: Invalid configuration of route … please provide 'pathMatch'`.

The **wildcard route**, `**`, matches any URL no earlier route matched. It renders a not-found page:

```typescript
{ path: '**', component: NotFound },
```

*A catch-all for unknown URLs.*

It must come **last**: since routes are matched in order, anything after it would be unreachable. Without one, navigating to an unknown URL fails with `NG04002: Cannot match any routes`, and the user is left on the page they were on, with no idea why the link didn't work.

The finished configuration:

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: 'my-courses', component: MyCourses },
  { path: '**', component: NotFound },
];
```

*Redirect first, specific routes in the middle, wildcard last.*

Opening one of these URLs directly, through a bookmark or a refresh, asks the server for that path. As the CLI and Hello World unit described, the host must be configured to return `index.html` for paths that aren't real files.

---

## Child Routes

Some pages are sections with their own sub-pages: an admin area with a page for courses and another for instructors, sharing a sidebar. **Child routes** express that:

```typescript
{
  path: 'admin',
  component: AdminLayout,
  children: [
    { path: '', redirectTo: 'courses', pathMatch: 'full' },
    { path: 'courses', component: ManageCourses },
    { path: 'instructors', component: ManageInstructors },
  ],
},
```

*An admin section. `/admin/courses` renders `ManageCourses` inside `AdminLayout`.*

`AdminLayout` renders for every `/admin/…` URL, and its template has its own `<router-outlet>`, where the child component appears. Child paths are relative to the parent, so `courses` here means `/admin/courses`. The layout, with its sidebar, stays on screen as the user moves between child pages.

---

## Key Takeaways

- The router swaps components in the browser instead of loading new pages, so navigation is fast and application state survives.
- Routes map paths (no leading slash) to components, are matched in order with the first match winning, and are registered with `provideRouter(routes)`.
- `<router-outlet>` marks where the routed component renders; everything around it stays.
- Use `routerLink` for links inside the app, with an array to build URLs from data; `href` reloads the whole app. `routerLinkActive` highlights the current link and needs `exact: true` on the home link.
- With `withComponentInputBinding()`, route and query parameters arrive as inputs, always as strings. The router reuses the component when only a parameter changes, so derive values from them with `computed()`.
- `Router.navigate()` is for navigation that follows logic; anything the user clicks should be a link.
- Empty-path redirects need `pathMatch: 'full'`. The `**` wildcard route goes last and renders a not-found page.
- Child routes render inside a parent component's own `<router-outlet>`.
