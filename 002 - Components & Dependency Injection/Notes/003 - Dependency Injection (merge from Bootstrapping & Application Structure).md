# Bootstrapping & Application Structure

**Bootstrapping** is the sequence that turns a static HTML file into a running Angular application. It's four steps long, and tracing it once removes most of the mystery about how an Angular app starts — and where to put things when it grows.

---

## The Startup Sequence

### 1. The Browser Loads `index.html`

```html
<body>
  <app-root></app-root>
</body>
```

*The served HTML page — `<app-root>` is an empty, meaningless element as far as the browser is concerned.*

The browser parses this, finds a tag it doesn't recognize, and does what HTML always does with unknown tags: renders it as an empty inline element and moves on. At this instant the page is genuinely blank.

The build has also injected `<script>` tags for our bundles. The browser downloads and runs them.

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

- Creates the application's **root injector** and registers every provider from `appConfig` in it
- Creates an instance of the root component class
- Finds the element matching that component's selector in the document
- Renders the component's template into that element
- Starts change detection

It returns a Promise, which is why `main.ts` ends with `.catch()`. If something fails during startup, that's where the error surfaces.

### 4. The Root Component Renders

```typescript
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'my-app';
}
```

*The root component — its `selector` is what connects the class to the `<app-root>` element in `index.html`.*

Angular renders this component's template inside `<app-root>`. That template contains other components, which contain others, and the component tree unfolds from there.

### How Angular Finds `<app-root>`

The link is the **selector**, and nothing more. `bootstrapApplication(App, ...)` reads `App`'s `@Component` metadata, finds `selector: 'app-root'`, and searches the document for a matching element.

Two consequences follow, and both explain real errors:

- **Rename the selector without renaming the tag in `index.html`, and the app silently doesn't start.** Angular finds no matching element, so there's nothing to render into. The page stays blank.
- **The tag name isn't special.** `app-root` is a convention, not a requirement. Change both sides to `<my-application>` and everything works. The `app-` prefix is a CLI default that keeps our components from colliding with real HTML elements or third-party ones.

---

## `app.config.ts` and the `provide*()` Pattern

Angular features are **opt-in**. A new project can't make HTTP requests until we say it should. This isn't friction for its own sake — features we never register never get bundled, so the app we ship stays smaller.

The opting-in happens in `app.config.ts`:

```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient()
  ]
};
```

*Application-level configuration — each `provide*()` function registers one framework feature for the whole application.*

Each entry is a function call that returns the set of providers a feature needs. `provideRouter(routes)` registers the `Router` service, the route configuration, and everything the router depends on internally. We call one function; Angular wires up a dozen things.

Some we'll use regularly:

| Function | From | Enables |
|---|---|---|
| `provideRouter(routes)` | `@angular/router` | Routing, `<router-outlet>`, `routerLink` |
| `provideHttpClient()` | `@angular/common/http` | `HttpClient` for API calls |
| `provideAnimations()` | `@angular/platform-browser/animations` | Angular's animation system |
| `provideBrowserGlobalErrorListeners()` | `@angular/core` | Reporting uncaught errors through Angular |

The error to recognize: injecting `HttpClient` into a service without `provideHttpClient()` in this array produces a **NullInjectorError — No provider for HttpClient**. It reads like a missing import, but the import is fine. The provider isn't registered. When we see "No provider for X," the first place to look is `app.config.ts`.

### Where This Came From

Codebases older than Angular 17 or so look different. Instead of `app.config.ts`, they have `app.module.ts` with an `@NgModule` decorator, and features are enabled by adding classes like `HttpClientModule` and `RouterModule.forRoot(routes)` to an `imports` array.

The idea is the same — declare what the application needs — but the mechanism was **NgModules**: containers that grouped components and declared dependencies. Standalone components plus `provide*()` functions replaced them as the default because NgModules added a layer of indirection that most applications didn't need. NgModules still work and are still supported. We'll recognize them, and we shouldn't be alarmed by them.

---

## Organizing an Application as It Grows

A new project puts everything in `src/app/`. That's fine for a handful of files and untenable at fifty. Since Angular doesn't impose a folder structure, we need a convention — and the one that holds up is to **organize by feature, not by file type**.

The instinct is to group by kind:

```
src/app/
├── components/     every component in the app
├── services/       every service in the app
└── models/         every interface in the app
```

*Grouping by file type — this looks tidy at first and becomes painful as the app grows.*

It reads well with ten files. At a hundred, working on one feature means jumping between three directories, and `components/` is an alphabetized list with no indication of what belongs with what. Worse, nothing shows which files are related, so deleting a feature means hunting for its pieces.

Grouping by feature holds up better:

```
src/app/
├── app.ts
├── app.config.ts
├── app.routes.ts
├── core/
│   ├── auth.service.ts
│   └── auth.guard.ts
├── shared/
│   ├── button/
│   └── truncate.pipe.ts
└── features/
    ├── products/
    │   ├── product-list/
    │   ├── product-detail/
    │   ├── product.service.ts
    │   ├── product.model.ts
    │   └── products.routes.ts
    └── orders/
        ├── order-list/
        └── order.service.ts
```

*Grouping by feature — everything one feature needs sits in one folder, including its components, services, models, and routes.*

Three regions, each with a clear rule:

- **`core/`** — things the application has exactly one of, used across features: authentication, the current user, interceptors, guards. If it's a singleton and it's app-wide, it belongs here.
- **`shared/`** — reusable, generic pieces with no feature knowledge: a button component, a date-formatting pipe, a modal. The test is whether it could be copied into a different application unchanged. If it mentions a product or an order, it isn't shared.
- **`features/`** — one folder per area of the application. Everything that area needs lives inside, including its own components, services, models, and route definitions.

The payoff is that a feature becomes a unit. New work starts in one folder. Deleting a feature means deleting a folder. And a new team member reading `features/` gets an accurate summary of what the application does.

### Naming Conventions

Consistency matters more than the specific choice, but the CLI's defaults are a reasonable standard:

- **Files:** lowercase with hyphens — `product-list.ts`, `auth.service.ts`
- **Classes:** PascalCase — `ProductList`, `AuthService`
- **Selectors:** a prefix plus hyphenated name — `app-product-list`

Two version-specific notes. Since Angular 20, the CLI drops the type suffix from component filenames (`product-list.ts`, not `product-list.component.ts`), while services keep `.service.ts`. And the `app-` selector prefix is configurable in `angular.json` — teams building shared libraries often set their own, so component tags don't collide across projects.

### When to Introduce Structure

Not on day one. A project with eight files doesn't benefit from a three-tier hierarchy, and premature structure is its own kind of clutter. The useful signal is friction: when we can't find a file quickly, or when `src/app/` needs scrolling, it's time. Reorganizing early is cheap.

---

## Key Takeaways

- Startup runs `index.html` → `main.ts` → `bootstrapApplication()` → root component, and the component tree unfolds from there.
- `bootstrapApplication()` creates the root injector, instantiates the root component, finds its element, renders, and starts change detection.
- Angular finds `<app-root>` by matching the root component's `selector` against the document. The tag name is convention; mismatched names produce a silently blank page.
- Framework features are opt-in through `provide*()` functions in `app.config.ts`, which keeps unused features out of the bundle.
- "No provider for X" almost always means a missing `provide*()` call, not a missing import.
- Older codebases use `app.module.ts` and `@NgModule` instead. Same purpose, older mechanism, still supported.
- Organize by feature rather than by file type: `core/` for app-wide singletons, `shared/` for generic reusables, `features/` for self-contained areas.
