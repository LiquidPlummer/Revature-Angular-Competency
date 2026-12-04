# Answer Key: Routing

## 001 - Routes and Navigation

**Q1:** Why do links inside an Angular app use `routerLink` rather than a plain `href`?

**A:** An **`href`** is a full browser navigation: the browser discards the page, downloads the app again and starts from scratch, losing all state held in memory, such as services. **`routerLink`** lets the router handle the click in the browser: it matches the new URL, swaps the component in the `<router-outlet>`, and updates the address bar, with no reload. On an `<a>`, `routerLink` still writes a real `href`, so middle-click, "open in new tab" and screen readers work. `href` remains correct for links that leave the app.

Discussion point: `RouterLink` is a directive and must be in the component's `imports`. Without it, the `<a>` renders with no `href` and clicking it does nothing, with no error.

---

**Q2:** Routes are matched in order, and the first match wins. What does that mean for where the `**` wildcard route goes, and for an empty-path redirect without `pathMatch: 'full'`?

**A:** The **wildcard** `**` matches every URL, so it must be **last**; any route after it is unreachable, and placed first it turns every page into the not-found page. An **empty-path redirect** has a similar problem: with the default prefix matching, the empty path is a prefix of every URL, so the redirect would capture everything. **`pathMatch: 'full'`** restricts it to a URL that is entirely empty. Angular refuses the ambiguous configuration at startup with `NG04014: Invalid configuration of route … please provide 'pathMatch'`.

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'courses', pathMatch: 'full' },
  { path: 'courses', component: CourseList },
  { path: 'courses/:id', component: CourseDetail },
  { path: '**', component: NotFound },
];
```

Discussion point: without a wildcard, an unknown URL fails with `NG04002: Cannot match any routes` and the user stays where they were, which looks like a broken link.

---

**Q3:** The router reuses a component when only its route parameter changes. Why does that make `computed()` the right way to derive data from the parameter?

**A:** Navigating from `/courses/101` to `/courses/102` keeps the same `CourseDetail` instance: the constructor and `ngOnInit` don't run again, but with **component input binding** the `id` input updates. A value looked up once, in `ngOnInit` or from `ActivatedRoute.snapshot`, keeps showing course 101. A **`computed()`** over the input recalculates whenever the input changes, so it stays correct for every parameter value.

```typescript
id = input.required<string>();
protected course = computed(() => this.catalog.find(Number(this.id())));
```

Discussion point: everything from a URL is a **string**, hence `Number()`. `withComponentInputBinding()` must be passed to `provideRouter()`; without it, a required input on a routed component fails with `NG0950`.

---

**Q4:** When does a value belong in a query parameter rather than a route parameter?

**A:** A **route parameter** (`/courses/:id`) **identifies** the resource the page is about, so it's part of the path and required. A **query parameter** (`/courses?sort=title`) **refines** a page that would make sense without it: sorting, filtering, paging. Both live in the URL, so a sorted or filtered view can be bookmarked and shared, and **Back** restores it. With input binding, a query parameter arrives as an optional input that is `undefined` when absent.

---

**Q5:** When should navigation be done with `Router.navigate()` instead of a link?

**A:** Use **`Router.navigate()`** when the navigation **follows logic**: after enrolling, after logging in, after saving, or when code chooses the destination. Anything the user simply clicks to go to a page should be a **`routerLink`**, because a real link has an `href`: it can be opened in a new tab, its URL shows on hover, and assistive technology announces it as a link. A `<button (click)>` that navigates loses all of that.

```typescript
protected enroll(course: Course) {
  this.enrollments.enroll(course);
  this.router.navigate(['/my-courses']);
}
```

---

**Q6:** What do child routes give a section of an app that separate top-level routes wouldn't?

**A:** **Child routes** render inside a parent route's component, which has its own `<router-outlet>`. The parent, such as an `AdminLayout` with a sidebar, stays on screen as the user moves between child pages, and only the inner outlet's content changes. The section also gets one place for things that apply to all of it: child paths are relative to the parent's, and a guard on the parent route protects every child.

---

## 002 - Lazy Loading

**Q1:** What does lazy loading change about when a route's code reaches the browser, and why does `loadComponent` make that possible where `component` doesn't?

**A:** A route's `component` is imported at the top of `app.routes.ts`, so it's part of the **initial** download whether or not the user ever visits it. **`loadComponent`** gives a function that uses a dynamic **`import()`** instead. Because nothing in the initial code refers to the component directly, the build puts it in a separate **lazy chunk**, and the router downloads it the first time the route is visited, then reuses it. **`loadChildren`** does the same for a whole group of routes from their own routes file.

```typescript
{ path: 'reports', loadComponent: () => import('./reports/reports').then((m) => m.Reports) },
```

Discussion point: `ng build` lists these under **Lazy chunk files**, named after the imported file, separate from the initial total. The Network tab shows the chunk downloading at the moment of the first visit.

---

**Q2:** Which routes are worth loading lazily, and why not make every route lazy?

**A:** Lazy loading pays off for **sections most users never visit**, such as admin areas, settings or reports: everyone else starts the app without downloading them. A page nearly everyone sees, like the course list, gains nothing, because it would be downloaded straight away anyway; making it lazy only adds a separate request and a short wait on first visit.

---

## 003 - Route Guards

**Q1:** Why is a route guard a better place for an access check than the target component's `ngOnInit`?

**A:** The router runs **guards before creating the target component**. A blocked navigation means the component is never constructed: its template never flashes on screen and its `ngOnInit` never starts work. A check in `ngOnInit` runs only after all that has begun. A guard also keeps the rule in **one place**: every protected route lists the same guard in `canActivate`, instead of repeating the check in each component, and a guard on a parent route covers all its children.

---

**Q2:** Why should a guard that blocks a navigation usually return a `UrlTree` rather than `false`?

**A:** **`false`** cancels the navigation silently: the URL doesn't change and nothing appears, so the link looks broken. A **`UrlTree`**, built with `router.createUrlTree()`, cancels it and redirects somewhere that explains the situation, such as the login page. It can also carry the attempted URL so the user can be sent back after logging in.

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

---

**Q3:** Why can a functional guard call `inject()`, and why did functions replace guard classes?

**A:** A guard function has no constructor, but Angular calls guards in an **injection context**, the same kind of place as a field initializer, so `inject()` works inside them. That made the class unnecessary: a **class-based guard** needed an `@Injectable()` class implementing `CanActivate`, with a `canActivate()` method, for what is fundamentally one decision. Class-based guards are deprecated. Any function matching **`CanActivateFn`** is a guard, whether it's in its own file or next to the service it uses.

---

**Q4:** Why is a route guard not a security measure, and what is it actually for?

**A:** A guard runs in the browser, in JavaScript the user has. The bundle can be read, revealing every route and template; the guard or the service it reads can be changed in the dev tools; and the server can be called directly, bypassing the app. **The real protection is the server refusing unauthorized requests.** Guards are **UX**: they keep users away from pages that can't work for them, send them somewhere useful, avoid requests that would be refused, and document a route's requirements in the configuration.

Discussion point: a useful test is to ask what someone could reach if the guard were removed. If the answer is a page of errors because the server rejects everything, the design is right; if it's real data, the vulnerability is on the server. Note also that a guard runs only on navigation: logging out while on a guarded page doesn't remove it.
