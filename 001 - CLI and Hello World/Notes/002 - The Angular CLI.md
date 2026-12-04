# The Angular CLI

Angular development happens through the **Angular CLI** — a command-line tool that creates projects, generates files, runs a development server, runs tests, and produces production builds. Nearly everything we do outside of writing code goes through `ng`.

---

## Installing the CLI

Angular is written in TypeScript, and browsers don't run TypeScript. Something has to compile it, bundle it, and serve it while we work. That something is **Node.js** — a JavaScript runtime that runs outside the browser.

This is the point that confuses newcomers most, so let's state it plainly: **Node is a build-time dependency, not a runtime one.** We need Node on our development machine to compile the app. The finished app is plain JavaScript, HTML, and CSS, and the browser runs it without Node anywhere in sight.

**npm** (Node Package Manager) installs alongside Node. It downloads the packages a project depends on — Angular itself included — into a `node_modules/` folder, reading the list from `package.json`. Each Angular version supports specific Node releases, listed at `angular.dev/reference/versions`; a current **LTS** (Long Term Support) release of Node is the safe choice.

```bash
node --version
npm install -g @angular/cli
ng version
```

*Checking the installed Node version, installing the Angular CLI globally with npm, and confirming the install — `ng version` reports the CLI version and, inside a project, the versions of its Angular packages.*

---

## `ng new` — Create a Project

```bash
ng new my-app
```

*Creates a complete, runnable Angular project in a new `my-app/` directory, installs its dependencies, and initializes a git repository.*

The CLI asks a few questions first:

- **The project name**, if we didn't pass one.
- **Which stylesheet system to use** — plain CSS, Tailwind, SCSS, Sass, or Less.
- **Whether to enable server-side rendering (SSR)**, which renders pages on a server before they reach the browser.

For learning, **CSS** and **no SSR** keep the generated project simple, and they're what our examples assume. Each answer is recorded in configuration and can be changed later. To skip the questions and accept every default, add `--defaults`.

Without our writing a line of code, the result is a working application with a build pipeline, a test setup, and a dev server already configured.

---

## `ng serve` — Run the Development Server

```bash
ng serve
```

*Compiles the app and serves it at `http://localhost:4200`, rebuilding and refreshing the browser automatically whenever a source file changes.*

This is the command we leave running all day. The **live reload** behavior — save a file, see the change — is the whole development loop. `ng serve` builds into memory and serves from there; it doesn't write files to disk, and what it produces is *not* what we deploy. That's `ng build`, covered in Building the App.

---

## `ng generate` — Scaffold Building Blocks

```bash
ng generate component product-list
ng g c product-list        # the same thing, abbreviated
ng g s course-catalog      # a service
ng g p seat-status         # a pipe
```

*Generating a component, a service, and a pipe — the CLI creates the files, fills in the boilerplate, and follows the project's naming conventions.*

Each command creates the files for one building block. A component gets its own folder — `product-list/` holding `product-list.ts`, `product-list.html`, `product-list.css`, and `product-list.spec.ts` — while a service or pipe is a single file plus its spec, such as `course-catalog.ts` and `seat-status-pipe.ts`. We'll learn what each building block is in the units ahead.

`ng generate` isn't only a typing shortcut — it's how a project stays conventional. Files land in the right place, are named consistently, and contain correct boilerplate. On a team, that consistency is what lets anyone open any folder and know what they're looking at.

Paths are relative to `src/app`, and the CLI creates any folders that don't exist:

```bash
ng g c features/products/product-list
```

*Generating a component inside a nested folder path.*

---

## `ng test` — Run the Tests

Notice that every `ng generate` command above also created a `.spec.ts` file, and `ng new` created one for the root component, `app.spec.ts`. These are **unit tests**, and the CLI comes with everything needed to run them:

```bash
ng test
```

*Builds the project's spec files and runs them with Vitest, Angular's default test runner, reporting which tests passed and failed.*

In a brand-new project, the tests the CLI generated pass straight away. Like `ng serve`, `ng test` keeps running and re-runs the tests when files change; `ng test --watch=false` runs them once and exits. For now it's enough to know the tests exist and how to run them — writing our own is the subject of the Testing unit.

---

## `ng build` — Produce a Deployable App

```bash
ng build
```

*Compiles and optimizes the application into the `dist/` folder as static files ready to be deployed to any web host.*

This is what we ship. Building the App, at the end of this unit, covers what it produces.

---

## Key Takeaways

- Node and npm are build-time tools: we need them to develop, but the finished app is static JavaScript, HTML, and CSS.
- The CLI installs with `npm install -g @angular/cli` and is the main interface to an Angular project.
- `ng new` creates a runnable project after asking for a name, a stylesheet system, and whether to enable SSR. CSS and no SSR keep it simple.
- `ng serve` runs a live-reloading dev server on port 4200; `ng build` produces what we deploy.
- `ng generate` scaffolds components, services, pipes, and more — keeping the project conventional matters more than the typing it saves.
- `ng generate` also creates a spec file for each building block, and `ng test` runs them all with Vitest.
