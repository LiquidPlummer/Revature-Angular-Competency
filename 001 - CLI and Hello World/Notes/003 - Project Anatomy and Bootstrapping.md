# Project Anatomy and Bootstrapping

`ng new` hands us a project with a couple of dozen files. Most of them we'll rarely touch, but a few decide how the app starts and what it can do. This topic walks the generated project, then traces **bootstrapping** — the sequence that turns a static HTML file into a running Angular application.

---

## The Generated Project

```
my-app/
├── angular.json          build and tooling configuration
├── package.json          dependencies and npm scripts
├── tsconfig.json         TypeScript compiler options
├── public/               static files copied into the build as-is
└── src/
    ├── index.html        the single HTML page
    ├── main.ts           the entry point
    ├── styles.css        global styles
    └── app/
        ├── app.ts        the root component class
        ├── app.html      the root component template
        ├── app.css       the root component styles
        ├── app.spec.ts   the root component's tests
        ├── app.config.ts application-level configuration
        └── app.routes.ts route definitions
```

*The generated project structure — configuration at the root, application source under `src/`, our own code under `src/app/`.*

- **`angular.json`** is the CLI's configuration. It defines what `ng build`, `ng serve`, and `ng test` actually do: output paths, which files count as assets, which global stylesheets to include, and how development and production builds differ. We edit it rarely, but when a global stylesheet isn't loading or an asset isn't being copied, this is where the answer is.
- **`package.json`** lists the packages the app needs at runtime (`dependencies`, such as `@angular/core`) and the ones needed only to build and test (`devDependencies`, such as the CLI and TypeScript). Its `scripts` give named shortcuts, so `npm start` runs `ng serve`.
- **`public/`** holds files copied into the build untouched — `favicon.ico`, images, fonts. A file at `public/logo.png` is served at `/logo.png`.
- **`styles.css`** is the global stylesheet. Almost everything else should be styled per component instead, which we'll cover with components.
- **`app.routes.ts`** maps URLs to components. It's empty in a new project; we'll fill it in the Routing unit.

The rest — `index.html`, `main.ts`, the root component, and `app.config.ts` — are the files that start the application, so we'll meet them in the order they run.

---

## The Startup Sequence

### 1. The Browser Loads `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>MyApp</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/x-icon" href="favicon.ico" />
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
```

*The one HTML page the browser loads — `<app-root>` is the element Angular will fill in.*

Two things to notice. There are no `<script>` tags — the build adds them, so we never manage bundle filenames by hand. And `<app-root>` means nothing to the browser. It does what HTML always does with an unknown tag: renders it as an empty element and moves on. At this instant the page is genuinely blank. Then the injected scripts download and run.

### 2. `main.ts` Runs

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

*The application entry point — it hands Angular the root component and the application configuration and asks it to start.*

This is the first line of our own code to execute. It names two things: which component is the root, and which configuration to start with.

### 3. `bootstrapApplication()` Starts Angular

This one call does a great deal:

- Creates the application's **root injector** — the place Angular keeps the services the whole app shares — and registers every provider from `appConfig` in it
- Creates an instance of the root component class
- Finds the element matching that component's selector in the document
- Renders the component's template into that element

It returns a Promise, which is why `main.ts` ends with `.catch()`. If something fails during startup, that's where the error surfaces.

### 4. The Root Component Renders

```typescript
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('my-app');
}
```

*The generated root component — its `selector` is what connects the class to the `<app-root>` element in `index.html`.*

Angular renders this component's template inside `<app-root>`. That template contains other components, which contain others, and the component tree unfolds from there. (The `signal()` holding the title is how Angular tracks values that change; we'll meet signals properly in unit 003.)

### How Angular Finds `<app-root>`

The link is the **selector**, and nothing more. `bootstrapApplication(App, ...)` reads `App`'s `@Component` metadata, finds `selector: 'app-root'`, and searches the document for a matching element.

Two consequences follow, and both explain real errors:

- **Rename the selector without renaming the tag in `index.html`, and the app doesn't start.** Angular finds no matching element, so there's nothing to render into. The page stays blank, and the only clue is an `NG05104` error in the browser console: *The selector "…" did not match any elements*.
- **The tag name isn't special.** `app-root` is a convention, not a requirement. Change both sides to `<my-application>` and everything works. The `app-` prefix is a CLI default that keeps our components from colliding with real HTML elements.

---

## `app.config.ts` and the `provide*()` Pattern

Angular's own services are ready to use, but some of them need to know things about our app before they're useful: the router can't guess which pages exist. That app-wide setup lives in `app.config.ts`:

```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes)
  ]
};
```

*The generated application configuration — each `provide*()` function sets up one framework feature for the whole application.*

Each entry is a function call that returns a set of **providers**, registrations in the application's root injector. Angular's own services, such as the router, are available without an entry here; what a `provide*()` call adds is **configuration** that only our app can supply. `provideRouter(routes)` gives the router our route list, along with the internal setup that puts it to work. We call one function; Angular wires up a dozen things.

The ones we'll use in this course:

| Function | From | Configures |
|---|---|---|
| `provideBrowserGlobalErrorListeners()` | `@angular/core` | Reporting uncaught errors through Angular |
| `provideRouter(routes)` | `@angular/router` | The router's routes (unit 007) |
| `provideHttpClient()` | `@angular/common/http` | `HttpClient`, for API calls (unit 008) |

> **In older code:** applications started from an `app.module.ts` file with an `@NgModule` decorator, booted with `platformBrowserDynamic().bootstrapModule(AppModule)`, and set up features by adding modules such as `RouterModule.forRoot(routes)` and `HttpClientModule` to the module's `imports` array. It's the same idea — declare what the app needs — with an older mechanism that standalone components and `provide*()` functions replaced.

---

## Organizing an Application as It Grows

A new project puts everything in `src/app/`. That's fine for a handful of files and untenable at fifty. Angular doesn't impose a folder structure, so we need a convention, and the one that holds up is to **organize by feature, not by file type**. Grouping by type (`components/`, `services/`, `models/`) scatters one feature across several directories; grouping by feature keeps it together:

```
src/app/
├── app.ts
├── app.config.ts
├── app.routes.ts
├── core/             app-wide singletons, such as authentication
├── shared/           generic reusable pieces, such as a button component
└── features/
    ├── courses/      everything the courses area needs
    └── enrollments/  everything the enrollments area needs
```

*Grouping by feature — each area of the app gets one folder holding its own components, services, and models.*

- **`core/`** holds things the application has exactly one of, used across features.
- **`shared/`** holds reusable pieces with no feature knowledge. The test is whether it could be copied into a different application unchanged.
- **`features/`** has one folder per area of the application, containing everything that area needs.

The payoff is that a feature becomes a unit: new work starts in one folder, and deleting a feature means deleting a folder. Don't impose this on day one, though — a project with eight files doesn't need it. Reorganize when finding files starts to take effort.

For names, consistency matters more than the specific choice, and the CLI's defaults are a reasonable standard: files in lowercase with hyphens (`product-list.ts`), classes in PascalCase (`ProductList`), and selectors with a prefix (`app-product-list`).

---

## Key Takeaways

- The generated project keeps configuration at the root (`angular.json`, `package.json`), static files in `public/`, and our code in `src/app/`.
- Startup runs `index.html` → `main.ts` → `bootstrapApplication()` → root component, and the component tree unfolds from there.
- Angular finds `<app-root>` by matching the root component's `selector` against the page. Mismatched names leave the page blank, with an `NG05104` error in the console.
- Framework features are configured through `provide*()` functions in `app.config.ts`, such as `provideRouter(routes)` handing the router its routes.
- "No provider found for X" almost always means a missing `provide*()` call, not a missing import.
- Organize by feature rather than by file type once the app grows: `core/`, `shared/`, and `features/`.
