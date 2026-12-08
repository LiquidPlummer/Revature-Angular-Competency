# Angular Foundations — Curriculum Outline

Subject: **Angular**, pinned to **Angular 22**. Ten units, sequenced by dependency.

A unit is one lesson. Each unit is a single folder with no topic subfolders. Every topic below becomes one numbered notes file in the unit's `Notes/` folder:

```
<Unit>/
├── Notes/              001 - <Topic>.md, 002 - <Topic>.md, …
├── Guided Examples/    usually one GCE for the unit, walking through its topics in order
├── Labs/               at most two labs
├── Review/             Reading Questions.md
└── Instructor/         Answer Key.md
```

Bullets under each topic are what that topic's notes must cover. Lab scope sits under the unit it belongs to.

---

## Lab Guardrails

- **Every lab stands alone.** Labs don't build on each other. A lab's starter project contains whatever that lab needs, even if that repeats code from another lab. READMEs never refer to other labs; when a lab reuses an idea, it points to the unit that taught it.
- **Standard project shape.** Each lab is a full `ng new` project on Angular 22, kept intact. Associates open the folder, run `npm install`, then `ng serve`.
- **One shared example.** Labs and GCEs use the course catalog by default. A `Course` has `id`, `title`, `instructor`, `startDate`, `tuition` and `seatsLeft`. Use a different example only where the course catalog genuinely doesn't fit.
- **No styling** beyond what keeps the page readable.
- **No tests and no grading**, except in unit 010. A lab is verified by running the app, and every step's instructions say what the associate should see.
- **Size:** about 3 components and 1 service per lab. This is a soft limit; go over it only when a lab genuinely needs to. A unit has at most two labs.
- **Out of scope is binding.** If something isn't in a lab's In-scope list, it doesn't appear in the code, not even commented out.
- **Concepts appear in order.** A lab, including its starter code, uses only what its own unit or an earlier unit teaches.
- **No HTTP before unit 008.** Before that, data is hardcoded in a service. From unit 008 on, labs call the shared **Course API** (Spring Boot, `http://localhost:8080/api`).

---

## Notes Conventions

- **"In older code" callouts.** The notes teach only the current form. Where a topic's bullets list an "In older code" item, add one short callout directly after the section that teaches its replacement:

  ```markdown
  > **In older code:** components declared inputs with the `@Input()` decorator instead of `input()`. It does the same job; when you see it, read it as an input.
  ```

  A callout is one short paragraph with at most one snippet. It helps associates recognize the old form: it names it, says what it matches today, and stops. No comparisons, no migration guide. Legacy forms that aren't listed get no callout.

---

## GCE Conventions

- **Overview paragraph.** Every GCE README has an overview right after *Running the Project*, before the first walkthrough section. It tells the reader what's coming and carries the ideas from the notes that the walkthrough relies on but doesn't explain, so a reader who skipped the notes still has the mental model.
  - One paragraph, two at most. No code.
  - It covers the problem the unit solves, its 2 to 4 core ideas, and how they fit together.
  - It includes any gotcha the notes treat as essential, such as `track` in `@for` or pure pipes and mutation.
  - It doesn't replace the notes or summarize every section.

  For example, from 004:

  > An Angular template is HTML with three kinds of extra power, and every section below uses one of them. **Control flow** blocks (`@if`, `@for`, `@switch`) decide which markup exists at all. `@for` needs a `track` expression so Angular can tell which row is which when the list changes, and reuse that row's DOM instead of rebuilding it. **Directives** add behavior to elements that already exist: a class binding toggles a CSS class, and a custom attribute directive packages behavior we can attach to any element. **Pipes** format a value for display without changing it. A pure pipe re-runs only when it receives a new value, which is why changing an array in place doesn't refresh what a pipe shows. Keep the three jobs apart (what exists, how it behaves, how it displays) and the rest of this project reads easily.

---

## 001 - CLI and Hello World

### 000 - TypeScript for Angular *(pre-read)*
- Classes, constructors and access modifiers
- Interfaces and type aliases for shaping data
- Decorators: what they are and how Angular uses them
- Generics, enough to read `signal<T>()` and `get<T>()`
- Strict mode, and strict null checks in particular

### 001 - The DOM and Single-Page Apps
- The DOM: the tree of objects the browser builds from HTML
- Working with it directly: `querySelector`, `textContent`, `classList`, `createElement` and `appendChild`, `addEventListener`
- A traditional site, where each page comes from the server, vs. a single-page app, where JavaScript swaps the content
- Why doing that by hand gets hard: application state and the DOM drift apart

### 002 - What Angular Is
- The single-page application model: one HTML page, with the app rendering everything after load
- Framework vs. library: what Angular decides for you
- Reading version-specific documentation

### 003 - The Angular CLI
- Installing the Angular CLI with npm
- `ng new` and the choices it prompts for
- `ng serve` and rebuilding on save
- `ng generate` for components, services, and other building blocks
- `ng test` running the spec files `ng generate` creates, as a first look ahead of unit 010

### 004 - Project Anatomy and Bootstrapping
- Anatomy of the generated project: `main.ts`, `app.config.ts`, the root component, `angular.json`, `public/`
- The startup sequence: `index.html` → `main.ts` → `bootstrapApplication()` → root component
- `app.config.ts` and the `provide*()` pattern: configuring framework features for the app
- Organizing an application as it grows: feature folders and naming
- In older code: NgModules and `bootstrapModule()`

### 005 - Building the App
- `ng build` and what lands in `dist/`
- `ng serve` vs. a production build
- Ahead-of-time compilation: templates become JavaScript at build time
- Reading chunk names in the build output
- Deploying to any static host, with no Node server required

**Two GCEs, no lab.** The GCEs are the unit's hands-on walkthroughs.
- **DOM Primer:** a plain `index.html` and `main.js` with no npm and no build step, opened directly in a browser. It renders a course list from an array, handles a click, and switches between two "pages" on `hashchange`. It covers topic 001 only.
- **Hello World:** the CLI project, covering topics 002–005.

---

## 002 - Components and Dependency Injection

### 001 - Components
- What a component is: a class, a template, styles, and a selector
- Standalone components and the `imports` array
- Inline vs. external templates and styles
- Style encapsulation, and why a component's styles stay inside it
- Composing components by nesting selectors
- A first look at a template talking to its class: `{{ }}` to display a plain property and `( )` to call a method on click, with the full treatment in unit 003

### 002 - Dependency Injection
- Why a class receives its dependencies instead of creating them
- `@Service()`: a class Angular creates once and shares across the app
- `inject()`, and where it can be called
- How Angular resolves a dependency
- In older code: `@Injectable({ providedIn: 'root' })`, and constructor injection

### 003 - Providers and the Injector Hierarchy
- Providing vs. injecting: a provider tells an injector how to create something, and `inject()` asks for it
- Ways to provide: `@Service()`, the `providers` array in `app.config.ts` (revisited from unit 001), and a component's `providers`
- The injector hierarchy following the component tree. A component-level provider gives each component instance its own copy; stated in a sentence or two, without a worked example, since there's no stateful service yet.
- The trap: listing a shared service in a component's `providers` "to make it available" creates a separate copy, and services never go in `imports`
- In older code: `@Injectable()` without `providedIn`, registered in a `providers` array

**Lab: Components**
- **Starter:** a new CLI project whose root component renders a single heading.
- **Build:** a course catalog page made of two generated child components nested in the root, each rendering its own properties.
- **In scope:** `ng generate component`; `@Component` metadata (`selector`, `templateUrl`, `styleUrl`, `imports`); nesting by selector; interpolation of plain class properties; component-scoped styles.
- **Out of scope:** signals; any binding other than interpolation; inputs and outputs; services and `inject()`; providers; content projection; control flow; routing.

---

## 003 - Signals and Data Binding

### 001 - How Angular Updates the Screen
- The problem: a value changes but the screen doesn't, such as a plain property changed from a timer
- What happens between a value changing and the DOM changing
- Vocabulary: change detection, the component tree
- Why Angular needs to be told what changed, which is the job signals do

### 002 - Signals
- `signal()`: reading, `.set()`, and `.update()`
- `computed()` for derived values: cached, read-only, and kept pure
- `effect()` for side effects, and why it's easy to misuse
- Signals vs. plain properties

### 003 - Data Binding
- Interpolation with `{{ }}`
- Property binding with `[ ]`, and attribute binding
- Event binding with `( )`, `$event`, and key modifiers
- Two-way binding with `[( )]`, including `[(ngModel)]` on a signal
- Template reference variables

### 004 - Change Detection
- What change detection does: passes over the component tree, refreshing only the DOM that changed
- Zoneless change detection, the default for new projects, and what triggers a view update
- How signals tell Angular exactly what changed
- Inspecting updates with Angular DevTools
- In older code: Zone.js

**Lab: Data Binding**
- **Starter:** a course card component that displays one hardcoded course as static text.
- **Build:** make the card interactive, with all its state in signals: buttons that change the seat count, a field bound two ways, and a computed total.
- **In scope:** `signal()`, `.set()`, `.update()`, `computed()`; interpolation; property binding; event binding with `$event`; `[(ngModel)]` with `FormsModule`; a template reference variable.
- **Out of scope:** `effect()`; inputs, outputs and `model()`; services; control flow; pipes; class and style bindings; form validation; setting `changeDetection` on a component.

---

## 004 - Control Flow, Directives and Pipes

### 001 - Built-in Control Flow
- `@if` and `@else`
- `@for`, why `track` is required, and `@empty`
- `@switch`
- In older code: `*ngIf` and `*ngFor`

### 002 - Attribute Directives
- Class and style bindings
- Writing a custom attribute directive, and the `host` property
- Components are directives with a template
- In older code: `@HostBinding`, `@HostListener`, `ngClass` and `ngStyle`

### 003 - Pipes
- Built-in pipes, pipe parameters, and chaining
- Writing a custom pipe with `transform()`
- Pure pipes: why mutating an array doesn't re-run a pipe

**Lab: Control Flow**
- **Starter:** a course list component holding a hardcoded catalog in a signal, with its template rendering only the first course.
- **Build:** render the whole catalog with `@for`, add an empty state, flag courses with few seats left, and show a status label per course.
- **In scope:** `@if`/`@else`; `@for` with `track` and `@empty`; `@switch`; reading signals in a template.
- **Out of scope:** pipes; directives; class and style bindings; inputs and outputs; services; `*ngIf` and `*ngFor`.

**Lab: Pipes and Directives**
- **Starter:** a course list already rendered with `@for`, showing raw dates and numbers.
- **Build:** format the list with built-in pipes, write a custom pipe that turns `seatsLeft` into a status label, then add a custom attribute directive that highlights a course on hover.
- **In scope:** `date`, `currency` and one other built-in pipe; pipe parameters and chaining; a custom pipe with `transform()`; class and style bindings; a custom attribute directive using `host`.
- **Out of scope:** impure pipes; the `async` pipe; `ElementRef` and `Renderer2`; `@HostBinding` and `@HostListener`; structural directives; `ngClass` and `ngStyle`; services.

---

## 005 - Component Communication and Services

### 001 - Inputs, Outputs and Models
- Unidirectional data flow: data down, events up
- `input()` for passing data from parent to child, including required inputs
- `output()` for emitting events from child to parent
- `model()` for two-way binding between parent and child
- Why a child shouldn't mutate a parent's object
- In older code: `@Input()`, and `@Output()` with `EventEmitter`

### 002 - Content Projection
- `<ng-content>` for passing markup into a component
- Multi-slot projection with `select`
- Projected content belongs to the parent: its bindings and styles are the parent's
- Input or projection: an input when the child decides the layout, projection when the parent decides what goes inside

### 003 - Services and Shared State
- When passing data up and down the tree becomes too burdensome
- Separation of concerns: what belongs in a component and what belongs in a service
- Services that hold shared state in signals, exposed read-only
- `@Service()` services as app-wide singletons, and a component-level provider (from unit 002) for state that belongs to one part of the screen

**Lab: Parent-Child Communication**
- **Starter:** a course list parent that holds the catalog in a signal, and an empty course card child.
- **Build:** pass each course into a card, have the card emit an enroll event to the parent, and bind a per-card field two ways between parent and child.
- **In scope:** `input()` and `input.required()`; `output()`; `model()`; binding all three from the parent's template.
- **Out of scope:** services; `@Input()` and `@Output()`; `effect()`; content projection; lifecycle hooks; routing.

**Lab: Services**
- **Starter:** two sibling components, a course list and an enrollment summary, each keeping its own copy of the enrolled courses, so they disagree on screen.
- **Build:** move the enrolled courses into a root service so both components agree, then provide the service at component level once to see each component get its own instance.
- **In scope:** `ng generate service`; `@Service()`; `inject()`; a private writable signal exposed with `asReadonly()`; `computed()` in a service; a component-level `providers` entry.
- **Out of scope:** HTTP; RxJS and `BehaviorSubject`; `@Injectable`; `autoProvided: false`; state management libraries; `effect()`.

---

## 006 - Component Lifecycle

### 001 - Lifecycle Hooks
- `ngOnInit`, and what belongs there rather than in the constructor
- `ngOnDestroy`, and `DestroyRef` for cleanup
- `ngAfterViewInit`
- The remaining hooks, as a short list
- In older code: `ngOnChanges`, and the signal-based alternative

**Lab: Lifecycle Hooks**
- **Starter:** a parent with a button that shows and hides a course detail child component.
- **Build:** have the child load its data on init, start a timer that it stops on destroy (once with `ngOnDestroy`, once with `DestroyRef`), and log when its view is ready, then watch the order of hooks in the console as it's toggled.
- **In scope:** `ngOnInit`; `ngOnDestroy`; `DestroyRef.onDestroy()`; `ngAfterViewInit`; `setInterval`/`clearInterval` as the resource being cleaned up.
- **Out of scope:** `ngOnChanges`; `ngDoCheck` and the `AfterContent`/`AfterViewChecked` hooks; RxJS and `takeUntilDestroyed`; HTTP; setting `changeDetection` on a component.

---

## 007 - Routing

### 001 - Routes and Navigation
- Defining routes and `provideRouter()`
- `<router-outlet>`, `routerLink`, and `routerLinkActive`
- Route parameters and reading them in a component
- Query parameters
- Navigating in code with `Router`
- Redirect and wildcard routes
- Child routes

### 002 - Lazy Loading
- Lazy-loading components with `loadComponent`
- `loadChildren` for a group of routes
- Finding the lazy chunk in `ng build` output, from 001/005

### 003 - Route Guards
- Functional route guards with `CanActivateFn`
- Returning `true`, `false`, or a redirect `UrlTree`
- Guards are UX, not security
- In older code: class-based guards

**Lab: Routing**
- **Starter:** a course list and a course detail component stacked on one page, with data from a service holding a hardcoded catalog in a signal.
- **Build:** turn it into a routed app with list and detail pages, a `:id` route, a nav bar that highlights the active link, and a not-found page.
- **In scope:** `provideRouter()`; route configuration; `<router-outlet>`; `routerLink` and `routerLinkActive`; route parameters; `Router.navigate()`; redirect and wildcard routes.
- **Out of scope:** HTTP; guards; resolvers; child routes; lazy loading; query parameters.

**Lab: Route Guards**
- **Starter:** a small routed course app with a public catalog page, an admin page, a login page, and a service holding a signal-based logged-in flag with a toggle.
- **Build:** protect the admin page with a functional guard that sends logged-out users to the login page.
- **In scope:** `CanActivateFn`; `inject()` inside a guard; returning a `UrlTree` from `router.createUrlTree()`; `canActivate` in the route configuration.
- **Out of scope:** class-based guards; `canMatch` and `canDeactivate`; real authentication; HTTP; resolvers.

---

## 008 - HttpClient

### 001 - Observables for HTTP
- An observable is a stream of values; an HTTP call returns one that emits a single value and completes
- Observables are lazy: nothing is sent until something subscribes
- Three ways to consume one: `subscribe()`, the `async` pipe, and `toSignal()`
- `pipe()` with `map` and `catchError`
- Unsubscribing: HTTP observables complete on their own; a long-lived stream is cleaned up with `takeUntilDestroyed`
- In older code: a `BehaviorSubject` holding state in a service

### 002 - Making Requests
- Configuring `HttpClient` with `provideHttpClient()`
- The Course API: starting it, and its endpoints
- GET, POST, PUT, and DELETE requests
- Typing responses with `get<T>()`, and what the type parameter doesn't check

### 003 - Errors and Async State
- Handling request errors with `catchError`
- Moving response data into signals with `toSignal()`
- `httpResource()` for value, loading and error state
- Rendering loading and error states in a template

### 004 - Interceptors
- Registering interceptors with `withInterceptors()`
- Writing a functional `HttpInterceptorFn`
- Adding an auth header to every request

**Lab: HttpClient**
- **Starter:** a course list app rendering a hardcoded catalog from a service, plus a README section on starting the Course API.
- **Build:** replace the hardcoded data with Course API calls to list, add, edit and delete courses, shape the response with `map`, and handle a failed request.
- **In scope:** `provideHttpClient()`; `get<T>()`, `post()`, `put()`, `delete()`; `subscribe()`; `toSignal()`; `pipe()` with `map` and `catchError`.
- **Out of scope:** interceptors; `httpResource()`; the `async` pipe; Subjects; operators other than `map` and `catchError`; form validation; retries and caching; real authentication.

---

## 009 - Forms

### 001 - Template-Driven Forms
- `ngModel` and validation attributes
- Form state: valid, dirty, and touched
- Showing errors only after a field is touched
- Submitting a form

### 002 - Reactive Forms
- `FormControl`, `FormGroup`, and `FormBuilder`
- Built-in validators
- Writing a custom validator
- Working with the form object: reading values and state, resetting

### 003 - Signal Forms
- Signal forms: a form model built on signals
- Validation and form state in signal forms
- Choosing between template-driven, reactive, and signal forms

**Lab: Forms**
- **Starter:** a course app that lists courses from the Course API, with a service that already has methods to fetch and create courses, and an empty "Add course" form area on the same page.
- **Build:** a template-driven "Add course" form with validation attributes, errors shown only after a field is touched, a submit button disabled while the form is invalid, and a submit that creates the course and refreshes the list.
- **In scope:** `FormsModule`; `ngModel` with `name`; `#form="ngForm"` and `#field="ngModel"`; `required`, `minlength` and `min`; valid, dirty and touched state; `(ngSubmit)`; calling the service on submit.
- **Out of scope:** reactive forms; signal forms; custom validators; async validators; cross-field validation; `FormArray`; routing to a separate page.

---

## 010 - Testing

### 001 - Running Tests with Vitest
- Running tests with `ng test` and Vitest
- Spec anatomy: `describe`, `it`, and `expect`

### 002 - Testing Components
- `TestBed` and `ComponentFixture`
- Rendering a component, querying the DOM, and triggering events
- Waiting for the view to update in a zoneless app

### 003 - Testing Services and HTTP
- Testing a service
- Replacing dependencies with test doubles through providers
- Testing HTTP calls with `provideHttpClientTesting()` and `HttpTestingController`

**Lab: Testing**
- **Starter:** a finished small course app, with a list component and a course service that uses `HttpClient`, whose generated specs have been emptied.
- **Build:** specs for a service method, for the list component's rendering and a click, and for the service's HTTP call.
- **In scope:** `ng test`; `describe`, `it` and `expect`; `TestBed`; `ComponentFixture`; DOM queries; triggering an event; a test double supplied through `providers`; `provideHttpClientTesting()`; `HttpTestingController`.
- **Out of scope:** end-to-end tests; coverage targets; snapshot tests; Karma and Jasmine; testing guards, interceptors or routes; third-party mocking libraries.

---

## Future Unit Candidates

Not yet scoped. These are outside the foundations course:

- `FormArray` and dynamic forms
- State management, including NgRx
- Server-side rendering and hydration
- Deployment and CI/CD
- Advanced routing: resolvers, `canMatch`, `canDeactivate`
- RxJS beyond HTTP: `switchMap` and other operators, `Subject` and `BehaviorSubject`, `toObservable()`

---

## Sequencing Notes

- **The TypeScript pre-read is an optional refresher.** TypeScript is covered elsewhere in the program, but associates who come from Java benefit from a reminder about decorators, generics and strict null checks. It's numbered `000` because it sits outside the unit's sequence.
- **The DOM primer opens unit 001.** A short look at the plain DOM API shows what a single-page app does under the hood, so *What Angular Is* can explain what Angular automates. Its GCE is plain HTML and JavaScript, so it needs no tooling.
- **Unit 002 is the whole of DI**: injecting and providing together, including the injector hierarchy. Its services are stateless, so per-component copies are only stated. Unit 005 shows them on a stateful service, and its Services lab practices them. Provider objects (`{ provide, useValue }`) first appear in unit 010, where tests use them to supply test doubles, and are explained there.
- **Unit 002 previews binding.** Interpolation and a click handler on plain properties let its components do something. Unit 003 teaches binding in full, and opens with the case the preview can't handle: a plain property changed from a timer.
- **Signals and Data Binding are one unit, and change detection joins them**, because signals hold the state, binding is how it reaches the template, and change detection is how Angular decides what to refresh. The unit opens with how Angular updates the screen, so signals arrive as the answer to a problem.
- **Pipes join Control Flow and Directives** as template tools. A custom pipe and a custom directive share a lab.
- **Content projection sits with Component Communication**, as the third way a parent hands something to a child: inputs pass values, outputs pass events back, and projection passes markup. With inputs already taught, the notes can answer the real design question, input or projection.
- **Services follow Component Communication**, so shared-state services arrive as the answer to passing data through too many layers.
- **Component Lifecycle follows Communication**, so there's a real component tree to reason about. It's the smallest unit by choice: lifecycle doesn't belong with services, and nothing else fits.
- **RxJS is folded into HttpClient** as its first topic, trimmed to what HTTP code needs: what an observable is, three ways to consume one, and `map` and `catchError`. Subjects appear only as an "In older code" callout, because signals now do their job in services. There's no separate RxJS lab; associates practice these in the HttpClient lab. This cut the outline from eleven units to ten.
- **Forms follows HttpClient**, so a form can submit to the Course API. The notes cover all three form systems; signal forms are stable as of Angular 22. The lab uses template-driven forms, the simplest of the three, because they build directly on `[(ngModel)]` from unit 003.
- **Lazy loading and interceptors have no lab steps.** Each is close to a one-line change, so the notes and the GCE cover them.
- **Testing comes last** so it can test components, services and HTTP calls. It uses Vitest, the CLI default for new projects since Angular 21. Karma is still supported for existing projects, but nothing in the course uses it.
- **Services use `@Service()`**, the decorator Angular 22 introduced and `ng generate service` produces. `@Injectable({ providedIn: 'root' })` gets an "In older code" callout in 002/002.
- **Legacy syntax gets one short "In older code" callout**, placed in the topic that teaches its replacement. There are no legacy labs and no legacy code beyond a single snippet. This is a deliberate choice: associates placed on client projects will meet legacy code, but the course has no time to teach two ways.
- **Labs stand alone** and don't build on each other (see Lab Guardrails).
- **Cut:** OnPush and change detection strategies, injection tokens, `@Service({ autoProvided: false })`, provider objects outside testing (`useClass`, `useFactory`, `useExisting`), NgModules as a topic, dynamic components, Webpack, Angular version history, bundle internals (budgets, source maps, minification), structural directives, and impure pipes.
