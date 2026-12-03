# Environment & the Angular CLI

Angular development happens through the **Angular CLI** — a command-line tool that creates projects, generates files, runs a development server, and produces production builds. Nearly everything we do outside of writing code goes through `ng`.

---

## Node and npm Prerequisites

Angular is written in TypeScript, and browsers don't run TypeScript. Something has to compile it, bundle it, and serve it while we work. That something is **Node.js** — a JavaScript runtime that runs outside the browser.

This is the point that confuses newcomers most, so let's state it plainly: **Node is a build-time dependency, not a runtime one.** We need Node on our development machine to compile the app. The finished app is plain JavaScript, HTML, and CSS, and the browser runs it without Node anywhere in sight. The server hosting our built app doesn't need Node either.

**npm** (Node Package Manager) installs alongside Node. It downloads the packages our project depends on — Angular itself included — into a `node_modules/` folder, and it reads the list of what to install from `package.json`.

Angular supports specific Node versions, and the supported range shifts with each Angular release. Installing the current **LTS** (Long Term Support) release of Node is the safe default. To check what we have:

```bash
node --version    # v22.x.x
npm --version     # 10.x.x
```

*Verifying the Node and npm versions installed on the machine — Angular's docs list the supported Node range for each Angular version.*

Then install the CLI globally:

```bash
npm install -g @angular/cli
ng version
```

*Installing the Angular CLI globally makes the `ng` command available anywhere; `ng version` confirms the install and reports the versions of Angular packages in the current project.*

---

## The Core CLI Commands

Four commands cover the large majority of daily work.

### `ng new` — Create a Project

```bash
ng new my-app
```

*Scaffolds a complete, runnable Angular project in a new `my-app/` directory, installs dependencies, and initializes a git repository.*

The CLI asks a few setup questions — which stylesheet format to use (CSS, SCSS, and so on), and whether to enable server-side rendering. For learning purposes, CSS and "no" to SSR keep the generated project simple. These choices are recorded in configuration and can be changed later.

The command finishes with a project that runs. That's worth pausing on: we haven't written a line of code, and there's already a working application with a build pipeline, a test setup, and a dev server configured.

### `ng serve` — Run the Development Server

```bash
ng serve
```

*Compiles the app and serves it at `http://localhost:4200`, rebuilding and refreshing the browser automatically whenever a source file changes.*

This is the command we leave running all day. The **live reload** behavior — save a file, see the change — is the whole development loop. Note that `ng serve` builds into memory and serves from there; it doesn't write files to disk, and what it produces is *not* what we deploy. That's `ng build`, covered below and in more detail later.

### `ng generate` — Scaffold Files

```bash
ng generate component product-list
ng g c product-list              # the same thing, abbreviated
ng g s data                      # a service
ng g p currency-format           # a pipe
```

*Generating a component, a service, and a pipe — the CLI creates the files, fills in the boilerplate, and follows the project's naming conventions.*

`ng generate` matters more than it first appears. It isn't only a typing shortcut — it's how the project stays conventional. Files land in the right place, are named consistently, and contain correct boilerplate. On a team, that consistency is what lets anyone open any folder and know what they're looking at.

Note that path is relative to `src/app`, and the CLI creates folders as needed:

```bash
ng g c features/products/product-list
```

*Generating a component inside a nested folder path — the CLI creates any directories that don't exist.*

### `ng build` — Produce a Deployable App

```bash
ng build
```

*Compiles and optimizes the application into the `dist/` folder as static files ready to be deployed to any web host.*

This is what we ship. We'll dig into what it actually produces in the Building & the Bundle notes, which close out this unit.

---

## Project Anatomy

Let's walk the generated project. The structure looks like a lot at first; most of it we'll rarely touch.

```
my-app/
├── angular.json          build and tooling configuration
├── package.json          dependencies and npm scripts
├── tsconfig.json         TypeScript compiler options
├── public/               static assets copied as-is
└── src/
    ├── index.html        the single HTML page
    ├── main.ts           the entry point
    ├── styles.css        global styles
    └── app/
        ├── app.ts        the root component class
        ├── app.html      the root component template
        ├── app.css       the root component styles
        ├── app.config.ts application-level configuration
        └── app.routes.ts route definitions
```

*The generated project structure — configuration at the root, application source under `src/`, our own code under `src/app/`.*

### `angular.json`

The CLI's configuration file. It defines the project's **build targets** — what `ng build`, `ng serve`, and `ng test` should actually do. Output paths, which files count as assets, which global stylesheets to include, and the differences between development and production builds all live here.

We edit it rarely, but knowing it exists matters: when a global stylesheet isn't loading or an asset folder isn't being copied, `angular.json` is where the answer is.

### `package.json`

Standard npm project file. Two parts matter most:

- **`dependencies`** — packages the app needs at runtime, such as `@angular/core` and `@angular/router`.
- **`devDependencies`** — packages needed only to build and test, such as the CLI and TypeScript.
- **`scripts`** — named shortcuts, so `npm start` typically runs `ng serve`.

### `src/index.html`

The single page. It's short, and almost all of it is boilerplate:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>MyApp</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>
```

*The one HTML page the browser loads — `<app-root>` is the mount point Angular fills in, and the build inserts script tags automatically.*

Two things to notice. There are no `<script>` tags — the build adds them, so we never manage bundle filenames by hand. And `<app-root>` is an element that means nothing to the browser; it's the **selector** of our root component, and Angular replaces its contents with the rendered application.

### `src/main.ts`

The entry point — the first of our code that runs:

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

*Starting the application: Angular creates the `App` root component using the settings in `appConfig` and renders it into the page.*

Small file, big job. It names the root component and the configuration, and hands both to Angular. We'll trace this sequence in detail in the Bootstrapping notes.

### `src/app/app.config.ts`

Application-wide configuration, chiefly the list of **providers** — the features this application is opting into:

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

*Registering application-level features — here, routing. Anything the whole app needs, such as HTTP support, gets added to this `providers` array.*

Angular features are **opt-in**. Routing works because `provideRouter()` is here. HTTP won't work until we add `provideHttpClient()`. This is deliberate: features we don't register don't get bundled into our app.

### `src/app/app.routes.ts`

An array mapping URL paths to components. Empty in a new project. We'll fill it in during the Routing notes.

### `public/`

Files here are copied into the build untouched — `favicon.ico`, images, fonts, a `robots.txt`. A file at `public/logo.png` is served at `/logo.png`. In Angular projects older than v18 this folder was `src/assets/`, and we'll still see that in existing codebases.

### `src/styles.css`

Global stylesheet. Rules here apply across the whole application. Almost everything else should be component-scoped instead — a distinction we'll explain in the Components notes.

---

## What a Component Folder Contains

Generating a component produces three or four files:

```
product-list/
├── product-list.ts        the class — logic and data
├── product-list.html      the template — structure
├── product-list.css       the styles — appearance, scoped to this component
└── product-list.spec.ts   the unit test file
```

*The files the CLI creates for a single component — logic, structure, appearance, and tests, grouped in one folder.*

The split is the old separation of concerns — structure, style, behavior — applied at the level of a single component rather than the whole application. Everything one piece of UI needs lives in one folder, and we can delete the folder to delete the feature.

There's a real payoff to the CSS file in particular: those styles are **scoped**. A `.title` rule in `product-list.css` affects only this component's template. We'll cover the mechanism (view encapsulation) in the Components notes, but the practical result is that we can name classes naturally without worrying about collisions elsewhere in the app.

### A Note on File Naming

Angular v20 changed the CLI's default naming. Components used to generate as `product-list.component.ts`, `product-list.component.html`, and so on, with the class named `ProductListComponent`. Newer versions drop the `.component` suffix: `product-list.ts` with a class named `ProductList`.

Both conventions work, and existing projects keep whichever they started with. When we see `.component.ts` files in a codebase or a tutorial, nothing is wrong — it's an older convention, and the concepts are identical.

### Inline Templates and Styles

For very small components, the template and styles can live in the class file instead of separate files:

```bash
ng g c badge --inline-template --inline-style
```

*Generating a component whose template and styles are written inside the TypeScript file rather than in separate files.*

Useful for tiny presentational components. Beyond a handful of lines, separate files stay easier to read.

---

## Key Takeaways

- Node and npm are build-time tools. The finished Angular app is static JavaScript, HTML, and CSS, and needs neither to run.
- The CLI is the primary interface: `ng new` creates, `ng serve` runs a live-reloading dev server on port 4200, `ng generate` scaffolds files, `ng build` produces the deployable output.
- `ng generate` keeps a project conventional — right location, right names, right boilerplate — which is worth more on a team than the typing it saves.
- `angular.json` configures the build; `package.json` tracks dependencies; `index.html` is the single page; `main.ts` starts the app; `app.config.ts` registers application-wide features.
- Angular features are opt-in through `provide*()` functions in `app.config.ts`.
- A component is a folder of three or four files — class, template, scoped styles, and a spec — so one piece of UI is self-contained.
- File naming changed in v20 (`product-list.ts` rather than `product-list.component.ts`). Both are common in the wild.
