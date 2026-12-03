# Route Guards

A **route guard** is a function the router calls before completing a navigation. It returns `true` to allow the navigation, `false` to block it, or a `UrlTree` to redirect somewhere else.

Guards are how we keep a login page from being bypassed, warn about unsaved changes, or send unauthorized users to a "not permitted" page — all without scattering those checks through every component.

---

## Where a Guard Runs

The order matters, because it explains what guards can and can't accomplish.

When a navigation starts, the router:

1. Matches the URL against the route configuration
2. **Runs the guards for the matched route**
3. If every guard allows it, resolves any route data
4. Destroys the current component and creates the new one
5. Updates the URL

Guards run at step 2 — **before the target component is created**. A blocked navigation means the component is never constructed, its `ngOnInit` never runs, and its data is never requested.

That's the value over a check inside the component. Checking in `ngOnInit` means the component already exists, its template may have flashed on screen, and its data fetches may already be in flight. The guard prevents all of it.

It also means the check lives in one place. Twelve protected routes share one guard rather than twelve copies of the same `ngOnInit` check, and adding a thirteenth is a line of configuration.

---

## Functional `CanActivate`

A guard is a plain function:

```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
```

*A guard allowing the navigation for signed-in users and redirecting everyone else to the login page.*

Attach it to routes with the `canActivate` array:

```typescript
export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'products', component: ProductList },
  { path: 'account', component: Account, canActivate: [authGuard] },
  { path: 'orders', component: OrderList, canActivate: [authGuard] },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: 'users', component: UserList }
    ]
  }
];
```

*Applying guards to routes — a parent's guards protect all of its children.*

Guards on a parent route protect every child, so the whole `/admin` section is covered by one declaration.

Multiple guards run in order, and **all must pass**. The first one to return anything other than `true` stops the navigation, and the rest don't run.

### Why `inject()` Rather Than Parameters

A guard is a function, not a class, so there's no constructor to inject into. Angular calls guards within an **injection context**, which is what makes `inject()` work inside them.

This is why functional guards replaced the older class-based ones. A class-based guard required a class implementing `CanActivate`, decorated with `@Injectable`, and registered as a provider — a lot of ceremony for what is fundamentally one function. Class-based guards are deprecated but still present in older codebases.

### The Guard Arguments

```typescript
export const authGuard: CanActivateFn = (route, state) => {
  const requiredRole = route.data['role'];
  const attemptedUrl = state.url;
  const id = route.paramMap.get('id');
  // …
};
```

*The arguments a guard receives — route metadata and parameters, plus the URL being navigated to.*

- **`route`** is an `ActivatedRouteSnapshot` — the matched route's parameters, query parameters, and static `data`.
- **`state`** is a `RouterStateSnapshot`, whose `url` is the full URL being attempted.

Route `data` allows one guard to serve several roles:

```typescript
{ path: 'admin', component: Admin, canActivate: [roleGuard], data: { role: 'admin' } },
{ path: 'reports', component: Reports, canActivate: [roleGuard], data: { role: 'manager' } }
```

*Passing configuration to a guard through route data, so one guard handles several different requirements.*

### Async Guards

A guard may return an Observable or Promise, and the router waits:

```typescript
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.checkSession().pipe(
    map(isValid => isValid ? true : router.createUrlTree(['/login'])),
    catchError(() => of(router.createUrlTree(['/login'])))
  );
};
```

*An asynchronous guard that verifies a session with the server before deciding.*

Navigation pauses until the Observable emits. Worth keeping fast — the user is looking at the old page while it runs, and a slow guard reads as an unresponsive application. The `catchError` matters too: a guard that throws leaves the navigation stuck.

### Other Guard Types

| Guard | Runs when |
|---|---|
| `CanActivateFn` | Entering a route |
| `CanActivateChildFn` | Entering any child of a route |
| `CanDeactivateFn` | Leaving a route |
| `CanMatchFn` | Deciding whether a route matches at all |

`CanDeactivate` is the unsaved-changes warning:

```typescript
export const unsavedChangesGuard: CanDeactivateFn<ProductForm> = (component) => {
  if (component.form.dirty) {
    return confirm('You have unsaved changes. Leave this page?');
  }
  return true;
};
```

*A guard preventing accidental navigation away from a form with unsaved edits.*

`CanMatch` is subtler and useful: rather than blocking a matched route, it decides whether the route matches. A failed `CanMatch` lets the router continue to later routes, which allows two routes on the same path resolving to different components for different users.

---

## Redirecting a Blocked Navigation

Returning `false` blocks the navigation and leaves the user where they were — with no explanation. The URL doesn't change, nothing visibly happens, and to the user the link appears broken.

Returning a `UrlTree` redirects instead:

```typescript
return router.createUrlTree(['/login']);
```

*Redirecting rather than silently blocking — the router navigates here instead.*

Prefer this. Almost always, a blocked navigation should send the user somewhere that explains the situation and offers a way forward.

### Returning to the Attempted Page

Better still, remember where they were going:

```typescript
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
```

*Capturing the attempted URL as a query parameter so the login page can return the user there.*

```typescript
export class Login {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  onLoginSuccess() {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
    this.router.navigateByUrl(returnUrl);
  }
}
```

*Reading the return URL after a successful login and sending the user to their original destination.*

Small detail, and it's the difference between a session timeout that costs a user their place and one they barely notice. Without it, someone deep-linked into a report signs in and lands on the home page, then has to find their way back.

One caution: `returnUrl` comes from the URL, so a crafted link could point it at an external site. Validating that it's a relative path before navigating is worth doing.

---

## Guards Are UX, Not Security

This is the most important thing in these notes.

**A route guard does not protect anything.** It improves the experience of an authorized user and stops nobody who is determined.

Everything a guard does happens in the browser, in JavaScript we shipped to the user. That code can be read, modified, and bypassed:

- The bundle can be read, revealing every route including admin ones.
- The browser console can call `router.navigate(['/admin'])` directly.
- The guard's logic can be modified in DevTools, or `AuthService.isLoggedIn()` overridden to return `true`.
- A request can be sent to the API with `curl`, skipping the application entirely.

That last point is the decisive one. **The real defence is the server refusing the request.** Everything else is presentation.

Consider what a bypassed guard actually gets someone. They reach `/admin` and the component loads. It calls `GET /api/admin/users`. If the server checks the token and returns `403 Forbidden`, they see an empty page with an error — they've gained nothing. If the server trusts the request because "only admins can reach that page," they now have the full user list.

**The guard hid the door. The server has to lock it.**

### What Guards Are Genuinely For

None of which makes guards useless — it makes them the right tool for a different job:

- **Not showing broken pages.** Loading a component that immediately 403s produces a page full of errors. A guard redirects to something coherent.
- **Sending users somewhere useful.** Redirecting to login with a return URL is real, valuable behavior.
- **Not wasting requests.** A blocked navigation makes no API calls that would only be rejected.
- **Making intent visible.** `canActivate: [adminGuard]` documents the requirement in the route configuration where anyone reading it will see it.

### The Division of Responsibility

| Layer | Responsibility |
|---|---|
| Route guard | Don't show the user a page they can't use |
| Component | Don't render actions the user can't perform |
| **Server API** | **Verify identity and permissions on every request** |

The server layer is the only one that provides security. The other two provide a coherent experience for legitimate users.

A useful test when writing a guard: **if someone removed this guard entirely, what could they access?** If the answer is "a page that shows errors because the API rejects everything," the design is right. If it's "real data," the vulnerability is on the server, and no amount of guard code will fix it.

---

## Key Takeaways

- Guards run before the target component is created — nothing renders, no `ngOnInit`, no data fetching for a blocked route.
- A functional guard is a plain function returning `true`, `false`, or a `UrlTree`, attached via `canActivate: [guardFn]`.
- Guards use `inject()` because Angular calls them in an injection context. Class-based guards are the deprecated older form.
- A parent route's guards protect all its children. Multiple guards run in order and all must pass.
- Route `data` lets one guard serve several routes with different requirements.
- Guards may return Observables or Promises; keep them fast and handle errors, or navigation hangs.
- Return a `UrlTree` rather than `false` — a silent block looks like a broken link. Carry the attempted URL as `returnUrl` so users land where they intended.
- **Guards are UX, not security.** They run in code the user controls and can be bypassed from the console.
- The server must verify permissions on every request. If removing a guard would expose real data, the vulnerability is on the server.
