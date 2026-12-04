# Route Guards

In this lab we'll protect a course catalog's admin page so that only logged-in users reach it, and everyone else is sent to the login page. We'll cover a functional guard typed as `CanActivateFn`, `inject()` inside a guard, returning a `UrlTree` from `router.createUrlTree()`, and attaching the guard to a route with `canActivate`.

The "login" here is a button that flips a signal. There's no password and no server, on purpose: a guard controls what the app shows, not what anyone can access, and we'll see why along the way.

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

Open <http://localhost:4200>, and open the browser's dev tools (**F12**) on the **Console** tab.

## Where We're Starting From

The app already has routing. Under the **Course Catalog** heading are a nav bar (**Catalog**, **Admin**, **Login**), a line saying whether we're logged in with a button to change it, and the current page.

- **`Session`** (`src/app/session.ts`) is a service holding a private `loggedIn` signal, exposed read-only as `isLoggedIn`, with `logIn()` and `logOut()` methods.
- **`App`** shows the nav, the logged-in line and its button, and the `<router-outlet>`.
- **`CatalogPage`** (`/catalog`) lists three courses. Anyone may see it.
- **`Admin`** (`/admin`) is the staff-only page.
- **`Login`** (`/login`) has a **Log in** button that calls `session.logIn()`.

The routes are in `src/app/app.routes.ts`.

## Guided Walkthrough

### Step 1: Find the Hole

Make sure the page says "Logged out", then click **Admin**. The staff-only page appears. The logged-in flag makes no difference to anything.

Hiding the **Admin** link from logged-out users wouldn't fix that, either. Type <http://localhost:4200/admin> into the address bar and press Enter: straight in. The URL is all anyone needs, and the router will render whatever the URL matches. Deciding whether a navigation may happen is a job for the router itself, and that's what a guard does.

### Step 2: Generate the Guard

In a second terminal, from the lab's folder:

```bash
ng generate guard admin --implements CanActivate
```

*Generating a guard that decides whether a route can be entered. Without `--implements`, the CLI asks which type we want.*

The CLI creates `src/app/admin-guard.ts`:

```typescript
import { CanActivateFn } from '@angular/router';

export const adminGuard: CanActivateFn = (route, state) => {
  return true;
};
```

*A guard that always allows the navigation.*

A guard isn't a class or a component. It's an exported **function** whose type is **`CanActivateFn`**: the router calls it before entering a route, and what it returns decides what happens next. Any function with this signature is a guard, wherever it lives.

Its two parameters describe the navigation:

- **`route`** holds details of the route being entered, such as its parameters.
- **`state`** holds the router's target state; `state.url` is the full URL the user asked for.

### Step 3: Attach It to the Admin Route

A guard does nothing until a route uses it. Let's first make it announce itself. Add a line at the top of the function body:

```typescript
console.log(`adminGuard: checking ${state.url}`);
```

*Logging each time the router consults the guard.*

In `app.routes.ts`, import the guard:

```typescript
import { adminGuard } from './admin-guard';
```

And add **`canActivate`** to the admin route:

```typescript
{ path: 'admin', component: Admin, canActivate: [adminGuard] },
```

*Asking the router to run `adminGuard` before entering `/admin`.*

`canActivate` takes an array because a route can have several guards; all of them must allow the navigation.

Save. Click **Catalog**, then **Admin**: the console shows `adminGuard: checking /admin`, and the page still appears, because the guard returns `true`. Click **Catalog** and **Login**: no log. The guard runs only for the route that lists it, and it runs **before** the `Admin` component is created.

### Step 4: Make It Decide

The guard needs to know whether the user is logged in, which means it needs the `Session` service. A guard is a function, so it has no constructor, but Angular calls guards in an **injection context**, so `inject()` works inside them just as it does in a component's field initializer.

Replace the guard:

```typescript
import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { Session } from './session';

export const adminGuard: CanActivateFn = (route, state) => {
  console.log(`adminGuard: checking ${state.url}`);
  const session = inject(Session);

  return session.isLoggedIn();
};
```

*Allowing the navigation only when the user is logged in.*

`Session` is a `@Service()`, so this is the same instance the nav bar's button uses: the guard and the button read the same signal.

Save, make sure we're logged out, and click **Catalog**, then **Admin**. The guard logs its check, and then... nothing. We stay on the catalog, the URL doesn't change, and no message appears. Returning **`false`** cancels the navigation, and as far as the user can tell, the link is broken.

Click the **Log in** button in the logged-in line, then **Admin** again. Now the guard returns `true` and the page appears.

### Step 5: Redirect Instead of Blocking

A blocked user should be sent somewhere that explains what's going on. A guard can return a **`UrlTree`**, a description of another URL, and the router navigates there instead.

Update the guard:

```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

export const adminGuard: CanActivateFn = (route, state) => {
  console.log(`adminGuard: checking ${state.url}`);
  const session = inject(Session);
  const router = inject(Router);

  if (session.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};
```

*Letting logged-in users through, and redirecting everyone else to the login page.*

**`router.createUrlTree()`** takes the same array of segments as `router.navigate()`, but instead of navigating, it builds the URL for the router to go to.

Save, log out, and click **Admin**. We land on `/login`, which says "Staff pages need you to log in." Now type <http://localhost:4200/admin> into the address bar: the guard runs for that navigation too, and we end up on `/login` again. The hole from Step 1 is closed for typed URLs as well as clicked links.

### Step 6: Send the User Back After Logging In

The login page logs us in, but leaves us on the login page. Since it's where blocked admin visits end up, it should continue to the admin page.

In `src/app/login/login.ts`, import `Router` and add a method:

```typescript
import { Router } from '@angular/router';
```

```typescript
private router = inject(Router);

protected logIn() {
  this.session.logIn();
  this.router.navigate(['/admin']);
}
```

*Logging in, then navigating to the page the guard protected.*

In `login.html`, make the button call the new method:

```html
<button (click)="logIn()">Log in</button>
```

Save. Log out, click **Admin**, and on the login page click **Log in**. We land on `/admin`, and the console shows the guard checking again: navigating there in code goes through the guard like any other navigation, and this time it allows it.

### Step 7: See What a Guard Doesn't Do

While on the admin page, click **Log out**. We're still looking at the admin page. A guard runs when the router **navigates**; it doesn't watch the session afterward. Click **Catalog**, then **Admin**, and the guard sends us to the login page again.

That's a small sign of a bigger point: **a route guard is not security.** Everything it does happens in the browser, in JavaScript we sent to the user, who can read and change it with the dev tools we've been using all along. What the guard really does is give logged-in users a coherent app and send everyone else somewhere useful. Protecting real data is the server's job: it has to check every request, because anyone can call it directly without going through our routes at all.

## Optional Exercises

These are extra practice, not part of the lab's core path. Each uses only what we've covered here.

### Exercise 1: A Guard for the Login Page

A logged-in user has no reason to see the login page. Write a second guard that lets logged-out users onto `/login` but redirects logged-in users to `/admin`. Attach it to the login route, and check both cases, including typing `/login` into the address bar while logged in.

### Exercise 2: Two Guards on One Route

Not every logged-in user is staff. Add an `isStaff` flag to `Session`, with its own button in `App` to switch it, and a new `/not-permitted` page explaining that the admin area is for staff. Write a `staffGuard` that redirects non-staff users there, and protect `/admin` with both guards: `canActivate: [adminGuard, staffGuard]`. Give each guard a log line, try every combination of the two flags, and note which guards run in each case.

### Exercise 3: What the Guard Can't Hide

Log out, so the guard keeps you away from the admin page. Now open the dev tools' **Sources** tab, press **Ctrl+Shift+F** (**Cmd+Option+F** on a Mac) to search all files, and search for "Staff only". Find the admin page's text in the app's JavaScript, then write a short comment in `admin-guard.ts` explaining what that means for anything a guarded page displays, and where real protection has to happen.
