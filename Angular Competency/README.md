# Angular — Curriculum Outline

Subject: **Angular**. Three units; topic numbering restarts inside each unit. Bullets under each topic are what that topic's `Notes/` should cover, not lesson files themselves.

Each topic folder holds its content split by modality. `Notes/` is written for every topic; `Labs/` and `Guided Examples/` exist only where there's material for them, and are listed per topic below.

```
Angular/
├── 001 - Intro/
│   └── 00X - Topic/
│       ├── Notes/                  reference notes (every topic)
│       └── Guided Examples/        runnable instructor walkthrough
├── 002 - Fundamentals/
│   └── 00X - Topic/
│       ├── Notes/
│       ├── Labs/                   hands-on associate project
│       └── Guided Examples/
└── 003 - Advanced/                 not yet scoped
```

Labs are Angular 21 projects and match the conventions used in the notes. The guided examples are older Angular 17 projects except `ANG-GCE-SIGNALS` — see [Material Notes](#material-notes) at the end for what that means in practice.

---

# 001 - Intro

## 001 - What Angular Is
- Single-page application model; what the browser actually loads
- Framework vs. library — what Angular decides for you
- Release cadence and versioning; how to read version-specific docs

## 002 - Environment & the Angular CLI

**Guided example:** [Hello World (ANG-GCE-HELLO)](001%20-%20Intro/002%20-%20Environment%20%26%20the%20Angular%20CLI/Guided%20Examples/001%20-%20Hello%20World%20(ANG-GCE-HELLO)/) — boilerplate tour, `ng new`, `ng generate`, `ng build`.

- Node and npm prerequisites
- `ng new`, `ng serve`, `ng generate`, `ng build`
- Project anatomy tour: `angular.json`, `package.json`, `src/main.ts`, `src/index.html`, `src/app/app.config.ts`, `src/app/app.routes.ts`, `public/`
- What a component folder contains and why it's three files

## 003 - TypeScript for Angular
- Classes, constructors, access modifiers
- Interfaces and type aliases for shaping data
- Decorators — what they are and how Angular uses them
- Generics, just enough for `get<T>()`
- Strict mode and what the compiler will reject

## 004 - How Angular Updates the Screen
- The core question: how does Angular know the screen needs to update?
- The render cycle — what happens between a value changing and the DOM changing
- Why this is a framework's job at all, and what you'd have to write by hand without one
- Vocabulary: change detection, the component tree, re-rendering
- Enough to recognize the symptom "a value changed but the screen didn't"

## 005 - Building & the Bundle
- What `ng build` produces: static HTML, JS and CSS in `dist/`
- The app the browser downloads is not the source tree — TypeScript is compiled away
- Development server vs. production build; what `ng serve` does differently
- Ahead-of-time compilation: templates become JavaScript at build time
- Bundling, tree-shaking and minification, in plain terms
- Reading the build output: chunk names, sizes, budgets
- Where the built app goes — any static host; no Node server required
- Source maps and debugging production builds

---

# 002 - Fundamentals

## 001 - Bootstrapping & Application Structure

**Guided example:** [Modules (ANG-GCE-MODULES)](002%20-%20Fundamentals/001%20-%20Bootstrapping%20%26%20Application%20Structure/Guided%20Examples/001%20-%20Modules%20(ANG-GCE-MODULES)/) — feature modules, `imports`/`exports`, and why standalone replaced them.

- How the app actually starts: `index.html` → `main.ts` → `bootstrapApplication()` → root component
- What `<app-root>` is and how Angular finds it
- `app.config.ts` and application-level providers — the `provide*()` pattern
- Where `provideRouter()`, `provideHttpClient()` and friends get registered, and why features are opt-in
- Organizing an app as it grows: feature folders, shared code, naming conventions

## 002 - Components

**Lab:** [Components](002%20-%20Fundamentals/002%20-%20Components/Labs/001%20-%20Components/) — generate two children, nest them by selector, render properties with `{{ }}`.

- The `@Component` decorator: selector, templateUrl, styleUrls
- The `imports` array — how a standalone component gets access to another component, directive, or pipe
- What happens when it's missing, and why that error looks like a template problem
- The component class as the template's data source
- Nesting components; the component tree
- View encapsulation — why component CSS doesn't leak

## 003 - Templates & Data Binding

**Lab:** [Data Binding](002%20-%20Fundamentals/003%20-%20Templates%20%26%20Data%20Binding/Labs/001%20-%20Data%20Binding/) — build `[value]` + `(input)` the long way, then collapse it into `[(ngModel)]`.
**Guided example:** [Data Binding (ANG-GCE-DATABINDING)](002%20-%20Fundamentals/003%20-%20Templates%20%26%20Data%20Binding/Guided%20Examples/001%20-%20Data%20Binding%20(ANG-GCE-DATABINDING)/) — interpolation, event and property binding, then two-way.

- Interpolation `{{ }}` and what expressions are legal in a template
- Property binding `[prop]` vs. plain HTML attributes
- Event binding `(event)` and `$event`
- Two-way binding `[(ngModel)]`, the banana-in-a-box, and why `FormsModule` is required
- Template reference variables

## 004 - Component Communication

**Lab:** [Parent-Child Communication](002%20-%20Fundamentals/004%20-%20Component%20Communication/Labs/001%20-%20Parent-Child%20Communication/) — `@Input()` down, `@Output()`/`EventEmitter` up.

- Unidirectional data flow: data down, events up
- `@Input()` — receiving data from a parent
- `@Output()` and `EventEmitter` — notifying a parent
- Why a child shouldn't mutate a parent's object directly
- Content projection with `<ng-content>`

## 005 - Signals & Reactivity

**Lab:** [Signals](002%20-%20Fundamentals/005%20-%20Signals%20%26%20Reactivity/Labs/001%20-%20Signals/) — converts Lab 3's finished code to signals piece by piece, ending on `computed()` and `model()`.
**Guided example:** [Signals (ANG-GCE-SIGNALS)](002%20-%20Fundamentals/005%20-%20Signals%20%26%20Reactivity/Guided%20Examples/001%20-%20Signals%20(ANG-GCE-SIGNALS)/) — **incomplete**, marked work-in-progress by its own README.

- What "reactive state" means and the problem it solves
- `signal()`, reading vs. setting, `.set()` and `.update()`
- `computed()` — derived values that stay correct
- `effect()` — side effects, and why it's easy to misuse
- `input()`, `output()`, `model()` as the signal-based replacements
- Signals vs. plain class properties; when the difference shows up
- How signals change change detection: fine-grained, targeted updates instead of checking the whole tree
- Inspecting updates with Angular DevTools

## 006 - Services & Dependency Injection

**Lab:** [Services](002%20-%20Fundamentals/006%20-%20Services%20%26%20Dependency%20Injection/Labs/001%20-%20Services/) — two siblings holding disagreeing copies of state, fixed with one root singleton.
**Guided example:** [Services (ANG-GCE-SERVICES)](002%20-%20Fundamentals/006%20-%20Services%20%26%20Dependency%20Injection/Guided%20Examples/001%20-%20Services%20(ANG-GCE-SERVICES)/) — `@Injectable`, DI, and where providing a service changes whether it's a singleton.

- Separation of concerns: what belongs in a component vs. a service
- `@Injectable({ providedIn: 'root' })` and the root singleton
- `inject()` for getting a service into a component
- Services as the home for shared state

## 007 - Forms
- What a form system gives you beyond plain `[(ngModel)]`: field state, validity, submit gating
- The three systems and why three exist: template-driven, reactive, signal forms
- **Signal forms:** the signal model, `form()`, schema-based validation, field state as signals
- **Reactive forms:** `FormControl`, `FormGroup`, `FormBuilder`, `Validators`, `[formGroup]`/`formControlName`
- **Template-driven:** `[(ngModel)]` with `name` inside `<form>`, validation attributes, `#ref="ngModel"`
- The shared vocabulary across all three: value, valid, touched, dirty
- Showing errors only after `touched`, and why
- Which to choose on a new project

## 008 - Directives

**Guided example:** [Directives (ANG-GCE-DIRECTIVES)](002%20-%20Fundamentals/008%20-%20Directives/Guided%20Examples/001%20-%20Directives%20(ANG-GCE-DIRECTIVES)/) — **empty scaffold**, no directive content written yet.

- What a directive is: behavior attached to an element, no template of its own
- Components are directives with a template — why the distinction matters
- `ngClass` and `ngStyle` for conditional classes and inline styles
- Writing a simple custom attribute directive; `ElementRef` and host bindings
- Structural directives — directives that add and remove elements, and the `*ngIf` / `*ngFor` shorthand they used

## 009 - Built-in Control Flow

**Lab:** [Built-in Control Flow](002%20-%20Fundamentals/009%20-%20Built-in%20Control%20Flow/Labs/001%20-%20Built-in%20Control%20Flow/) — `@for`/`track`, `@if` chains, `@switch`, and an `@empty` block.

- Why Angular replaced the structural directives with template syntax
- `@if` / `@else if` / `@else`
- `@switch` / `@case` / `@default`
- `@for`, and why `track` is mandatory
- `@empty` for the zero-results case

## 010 - Pipes

**Lab:** [Pipes](002%20-%20Fundamentals/010%20-%20Pipes/Labs/001%20-%20Pipes/) — built-ins with arguments and chaining, then a custom `initials` pipe.

- What a pipe is and where the transformation happens
- Common built-ins: `date`, `currency`, `uppercase`/`titlecase`, `json`
- Passing parameters and chaining pipes
- Writing a custom pipe with `PipeTransform`
- Pure vs. impure pipes and the performance cost

## 011 - Component Lifecycle

**Lab:** [Lifecycle Hooks](002%20-%20Fundamentals/011%20-%20Component%20Lifecycle/Labs/001%20-%20Lifecycle%20Hooks/) — log hook order, then create and fix a real `setInterval` leak.

- The hook sequence, start to finish
- `ngOnInit` — why constructors aren't the place for setup
- `ngOnChanges` and `SimpleChanges`
- `ngOnDestroy` — cleanup, intervals, and leaks
- Remaining hooks by name and purpose

## 012 - HTTP & Async Data

**Lab:** [HttpClient](002%20-%20Fundamentals/012%20-%20HTTP%20%26%20Async%20Data/Labs/001%20-%20HttpClient/) — `provideHttpClient()`, `get<T>()`, the `async` pipe, and a deliberate error path. No server needed.

- `provideHttpClient()` and why HTTP is opt-in
- Observables vs. Promises — the practical difference
- `get<T>()` and typing a response
- `post<T>()` — sending data, and why nothing happens until you subscribe
- `subscribe()` vs. the `async` pipe
- `toSignal()` — bringing an Observable into signal-based state
- Basic error handling
- Why async data changes how templates render

## 013 - Routing & Navigation

**Lab:** [Navigation and Routing](002%20-%20Fundamentals/013%20-%20Routing%20%26%20Navigation/Labs/001%20-%20Navigation%20and%20Routing/) — routes array, outlet, `routerLink`, a `:id` param, and a wildcard 404.
**Guided example:** [Routing & Guards (ANG-GCE-ROUTING)](002%20-%20Fundamentals/013%20-%20Routing%20%26%20Navigation/Guided%20Examples/001%20-%20Routing%20%26%20Guards%20(ANG-GCE-ROUTING)/) — covers routing **and** route guards; also serves topic 014.

- Client-side routing vs. server round-trips
- The routes array, `provideRouter()`, `<router-outlet>`
- `routerLink` vs. `href`
- Route parameters and `ActivatedRoute`
- Programmatic navigation with `Router`
- Wildcard and redirect routes

## 014 - Route Guards

**Lab:** [Route Guards](002%20-%20Fundamentals/014%20-%20Route%20Guards/Labs/001%20-%20Route%20Guards/) — show a hidden link isn't protection, then guard the route and upgrade `false` into a redirect.
**Guided example:** the second half of [Routing & Guards (ANG-GCE-ROUTING)](002%20-%20Fundamentals/013%20-%20Routing%20%26%20Navigation/Guided%20Examples/001%20-%20Routing%20%26%20Guards%20(ANG-GCE-ROUTING)/), filed under topic 013.

- What a guard is and where it runs in the navigation lifecycle
- Functional `CanActivate`
- Redirecting a blocked navigation
- Guards are UX, not security — the server still enforces access

---

# 003 - Advanced

Not yet scoped. Candidate topics, named in the Fundamentals notes so students know they exist:

- Advanced forms — `FormArray`, dynamic controls, custom and async validators, cross-field validation
- RxJS — operators beyond a single `catchError`, subjects, subscription management
- HTTP interceptors — auth headers, retries, centralized error handling
- Lazy loading and route-level code splitting
- Testing — TestBed, component and service specs
- State management — NgRx and alternatives
- Server-side rendering & hydration
- Deployment — CI/CD, hosting configuration

---

# Material Notes

Every lab and guided example now sits inside the topic it belongs to, alongside that topic's `Notes/`. This section records what's here, what state it's in, and the gaps.

## Running the material

Each lab and guided example is a standalone Angular project. Open its folder, run `npm install`, then `ng serve`. No lab depends on a previous lab's folder — where one builds on an earlier idea, its starter code ships that state already built.

## Coverage

| Topic | Notes | Lab | Guided example |
|---|:--:|:--:|:--:|
| Intro / 001 - What Angular Is | Y | — | — |
| Intro / 002 - Environment & the Angular CLI | Y | — | Y |
| Intro / 003 - TypeScript for Angular | Y | — | — |
| Intro / 004 - How Angular Updates the Screen | Y | — | — |
| Intro / 005 - Building & the Bundle | Y | — | — |
| 001 - Bootstrapping & Application Structure | Y | — | Y |
| 002 - Components | Y | Y | — |
| 003 - Templates & Data Binding | Y | Y | Y |
| 004 - Component Communication | Y | Y | — |
| 005 - Signals & Reactivity | Y | Y | partial |
| 006 - Services & Dependency Injection | Y | Y | Y |
| 007 - Forms | Y | — | — |
| 008 - Directives | Y | — | stub |
| 009 - Built-in Control Flow | Y | Y | — |
| 010 - Pipes | Y | Y | — |
| 011 - Component Lifecycle | Y | Y | — |
| 012 - HTTP & Async Data | Y | Y | — |
| 013 - Routing & Navigation | Y | Y | Y |
| 014 - Route Guards | Y | Y | shared with 013 |

## Gaps worth knowing about

- **`ANG-GCE-DIRECTIVES` is an empty scaffold.** Default CLI README, default placeholder template, no directive code. It's filed under Directives so it's findable, but there is nothing to walk through yet.
- **`ANG-GCE-SIGNALS` is incomplete**, and says so in its own README. It's the only Angular 21 guided example.
- **`ANG-GCE-ROUTING` covers two topics.** Its README teaches routing and then route guards. The project is filed under 013 - Routing & Navigation; topic 014 - Route Guards points at it rather than duplicating it.
- **No lab or guided example for Forms, or for any Intro topic** other than the CLI walkthrough — which leaves Building & the Bundle, now Intro 005, with notes only.
- **Guided examples are Angular 17.** They use the older conventions the notes describe as dated: `.component.ts` file naming, `src/assets/` rather than `public/`, `*ngIf`/`*ngFor`, and NgModules. The notes cover both old and new forms, so this is usable — but worth flagging to associates so they don't read the older style as current. The labs are all Angular 21 and match the notes directly.

## Lab summaries

**1. Components** — `ng generate component`, `@Component` metadata (`selector`, `templateUrl`, `styleUrl`, `imports`), nesting by selector, interpolation. Render a class property in the shell, generate two children, give each its own properties, nest both by importing them and using their selectors.

**2. Data Binding** — interpolation, property binding (`[value]`, `[disabled]`), event binding (`(click)`, `(input)`), two-way with `[(ngModel)]` and `FormsModule`. Build a text field and button the long way with `[value]` plus an `(input)` handler, then replace that pair with `[(ngModel)]`.

**3. Parent/Child Communication** — `@Input()`, `@Output()` with `EventEmitter`, data down / events up. Nest a child, declare an input and bind the parent's object into it, add a `[(ngModel)]` field for local edits, then emit the edit upward.

**4. Signals** — `signal()`, `.set()`, `.update()`, `computed()`, plus `input()`, `output()`, `model()`. Takes Lab 3's finished code and converts it piece by piece with no change in behaviour. Ends on a `computed()` and a two-way bound `model()`.

**5. Services** — `@Injectable({ providedIn: 'root' })`, `inject()`, sharing state between unrelated components. Starts from two siblings that each hold their own copy of the same state and disagree; move the signal into a service, inject it into both, confirm one shared instance fixes the mismatch.

**6. Built-in Control Flow** — `@for` with `track`, `@empty`, `@if`/`@else if`/`@else`, `@switch`/`@case`/`@default`. Render a hardcoded array, branch on seat counts and course format, then add an `@empty` block with buttons that clear and restore the list.

**7. Pipes** — `titlecase`, `uppercase`, `date`, `currency`, `json`, arguments, chaining, and a custom pipe implementing `PipeTransform`. Apply each built-in to Lab 6's list, pass format arguments with `:`, then generate a custom `initials` pipe and chain it with `uppercase`.

**8. Lifecycle Hooks** — `ngOnInit`, `ngOnChanges` with `SimpleChanges`, `ngOnDestroy`, and hook order across parent and child. Log each hook, start a `setInterval` in `ngOnInit`, watch it keep ticking after destroy, then fix the leak in `ngOnDestroy`.

**9. HttpClient** — `provideHttpClient()`, injecting `HttpClient`, `get<T>()`, the `async` pipe, one `catchError`. Replace a hardcoded array with a GET against a static JSON file in `public/`, unwrap with `async`, then break the URL on purpose. No server to run.

**10. Navigation & Routing** — the routes array, `provideRouter()`, `<router-outlet>`, `routerLink`, a `:id` param via `ActivatedRoute`, and a wildcard 404. Define routes for three components, add the outlet and nav bar, link into a parameterised detail route, read the param, then wire the `'**'` route last.

**11. Route Guards** — a functional `CanActivate` guard, `inject()` inside a guard, `inject(Router)` and `createUrlTree()` for redirecting. Show that a hidden link isn't a protected route by pasting the URL, generate a guard, read the session service's `isLoggedIn` signal, wire it into the detail route, then upgrade a bare `false` into a redirect.

## Guided example summaries

**Hello World (`ANG-GCE-HELLO`)** — boilerplate tour of a new project: `ng new`, `ng generate component`, the project files, and `ng build` / `ng serve`. Pairs with the Environment & CLI notes.

**Modules (`ANG-GCE-MODULES`)** — feature modules for grouping related dependencies, the `@NgModule` decorator's `imports`/`exports`, the difference between JS `import` statements and Angular's arrays, and why standalone components replaced the module requirement in v17. Pairs with the Bootstrapping notes' NgModule section.

**Data Binding (`ANG-GCE-DATABINDING`)** — string interpolation, event binding, property binding, then two-way binding built from the event and property pair.

**Services (`ANG-GCE-SERVICES`)** — `@Injectable`, dependency injection, and the several places a service can be provided — including the trap that providing one in a component's `imports` array gives each component its own instance rather than a singleton.

**Routing & Guards (`ANG-GCE-ROUTING`)** — the routes array, `provideRouter()`, `routerLink`, `<router-outlet>`, named outlets, then three route guards written three different ways (a generated guard function, a service method, and a loose function in a service file) to show that only the `CanActivateFn` signature matters.
