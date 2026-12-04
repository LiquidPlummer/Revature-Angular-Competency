# Route Guards

A **route guard** is a function the router calls before completing a navigation. It decides whether the navigation goes ahead, is blocked, or is redirected somewhere else. Guards keep a logged-out user from landing on an admin page they can't use, and they do it in one place rather than in every component that needs the check.

---

## Where a Guard Runs

When a navigation starts, the router matches the URL against the routes, **runs the guards for the matched route**, and only if they all allow it, destroys the current page's component, creates the new one and updates the URL.

Because guards run first, a blocked navigation means the target component is never created: its template never flashes on screen and its `ngOnInit` never runs. A check inside the component would be too late for that. It also keeps the rule in one place: ten protected routes share one guard instead of ten copies of the same check, and protecting an eleventh is one line of configuration.

---

## Functional Guards with `CanActivateFn`

A guard that decides whether a route can be entered has the type **`CanActivateFn`**. The CLI generates one:

```bash
ng generate guard admin
```

*Generating a guard. When the CLI asks which type, choose `CanActivate`.*

It creates `admin-guard.ts`, which we fill in:

```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

export const adminGuard: CanActivateFn = (route, state) => {
  const session = inject(Session);
  const router = inject(Router);

  if (session.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};
```

*Allowing logged-in users through, and sending everyone else to the login page.*

A guard is attached to a route with **`canActivate`**:

```typescript
export const routes: Routes = [
  { path: 'courses', component: CourseList },
  { path: 'admin', component: Admin, canActivate: [adminGuard] },
  { path: 'login', component: Login },
];
```

*Protecting `/admin`. The other routes are unaffected.*

A few rules apply:

- **A guard is just a function with that signature.** It can live in its own file, as the CLI generates it, or next to the service it uses; it can be an arrow function or a `function` declaration. The router only cares that it matches `CanActivateFn`.
- **Guards use `inject()`.** A function has no constructor to receive dependencies, but Angular calls guards in an **injection context**, the same kind of place a field initializer is, so `inject()` works inside them.
- **A parent's guards protect its children.** `canActivate` on a route with `children` covers every child route under it.
- **Several guards can protect one route**, as in `canActivate: [loggedInGuard, adminGuard]`. They all must allow the navigation.

The two parameters describe the navigation: `route` holds the matched route's parameters, and `state.url` is the full URL being attempted.

---

## Allow, Block or Redirect

A guard returns one of three things:

| Returns | Result |
|---|---|
| `true` | The navigation continues. |
| `false` | The navigation is cancelled. The user stays on the current page. |
| A `UrlTree` | The navigation is cancelled and replaced by one to the given URL. |

*The three outcomes of a guard.*

`false` looks reasonable but makes a poor experience: the URL doesn't change, nothing happens on screen, and to the user the link simply looks broken. (`router.navigate()` resolves to `false` in this case, which is how code can tell.) Almost always, a blocked user should be sent somewhere that explains the situation, which is what a **`UrlTree`** does. `router.createUrlTree()` takes the same segments as `router.navigate()`, but instead of navigating, it describes a URL for the router to go to.

### Returning to the Attempted Page

A redirect is better still if the login page can send the user back where they were going. The guard passes the attempted URL as a query parameter:

```typescript
return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
```

*Redirecting to `/login?returnUrl=%2Fadmin`.*

With component input binding, the login page receives it as an input, and after logging in, navigates there with `navigateByUrl()`, which takes a complete URL string:

```typescript
export class Login {
  returnUrl = input<string>();

  private session = inject(Session);
  private router = inject(Router);

  protected logIn() {
    this.session.logIn();
    this.router.navigateByUrl(this.returnUrl() ?? '/');
  }
}
```

*Sending the user back to the page they originally asked for.*

Without it, someone following a link to a page that needs a login signs in and lands on the home page, then has to find their way back.

> **In older code:** guards are classes decorated with `@Injectable()` that implement the `CanActivate` interface, with a `canActivate(route, state)` method, and the class itself goes in the route's `canActivate` array. They're deprecated; a functional guard does the same job in a single function.

Angular has other guard types for other moments, such as leaving a page, but `CanActivateFn` is the one most apps need. A guard can also return an observable or a Promise when its decision needs data from a server; we'll meet observables in the HttpClient unit.

---

## Guards Are UX, Not Security

This is the most important point about guards: **a route guard doesn't protect anything.** It improves the experience of users who are allowed in, and stops nobody who's determined to get past it.

Everything a guard does happens in the browser, in JavaScript we shipped to the user. That code can be read, changed and skipped:

- The bundle can be read, revealing every route, admin ones included.
- The guard's logic, or the service it reads, can be changed from the browser's dev tools.
- Most decisively, a request can be sent straight to the server with a tool like `curl`, bypassing the app entirely.

So the real protection has to be **the server refusing the request.** If someone bypasses the admin guard and the admin page asks the server for data, a server that checks permissions responds with `403 Forbidden`, and they've gained an empty page. A server that assumes "only admins can reach that page" hands over the data. **The guard hides the door; the server has to lock it.**

That doesn't make guards useless. They're the right tool for a different job:

- **Not showing pages that can't work.** A page whose requests will all be rejected is a page full of errors; a redirect is coherent.
- **Sending users somewhere useful**, such as the login page with a way back.
- **Not wasting requests** that would only be refused.
- **Documenting intent.** `canActivate: [adminGuard]` states the requirement right in the route configuration.

A useful test when writing a guard: **if someone removed it entirely, what could they reach?** If the answer is a page of errors because the server rejects everything, the design is right. If it's real data, the vulnerability is on the server, and no guard can fix it.

---

## Key Takeaways

- Guards run before the target component is created, so a blocked route never renders.
- A functional guard is any function matching `CanActivateFn`, attached with `canActivate: [guard]`. It uses `inject()`, because Angular calls it in an injection context.
- A parent's guards protect its children; when several guards protect a route, all must allow it.
- Return `true` to allow, `false` to block silently, or a `UrlTree` from `router.createUrlTree()` to redirect. Prefer the redirect, and carry the attempted URL along as `returnUrl`.
- Class-based guards are the deprecated older form.
- **Guards are UX, not security.** The server must check permissions on every request.
