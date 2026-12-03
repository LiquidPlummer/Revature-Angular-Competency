# Angular Foundations — Curriculum Outline

Subject: **Angular**. Eleven units, sequenced by dependency.
Bullets under each unit are what that unit's content should cover. Lab scope is not yet set.

---

## 001 - CLI & Hello World
- Installing the Angular CLI with npm
- `ng new` and the choices it prompts for
- Anatomy of the generated project: `main.ts`, `app.config.ts`, the root component, `angular.json`
- The single-page application model: one HTML page, with the app rendering everything after load
- `ng serve` and rebuilding on save
- `ng generate` for components, services, and other building blocks
- `ng build` and what lands in `dist/`

## 002 - Components & Dependency Injection
- What a component is: a class, a template, styles, and a selector
- Standalone components and the `imports` array
- Inline vs. external templates and styles
- Style encapsulation, and why a component's styles stay inside it
- Composing components by nesting selectors
- Why a class receives its dependencies instead of creating them
- `inject()` and providers
- The injector hierarchy following the component tree: root vs. component-level providers
- The `providers` array in `app.config.ts`, revisited from unit 1
- Injection tokens for values that aren't classes

## 003 - Signals & Data Binding
- `signal()`: reading, `.set()`, and `.update()`
- `computed()` for derived values
- `effect()` for side effects
- Interpolation with `{{ }}`
- Property binding with `[ ]`
- Event binding with `( )` and `$event`
- Two-way binding with `[( )]`
- Template reference variables

## 004 - Control Flow, Directives & Pipes
- `@if` and `@else`
- `@for`, why `track` is required, and `@empty`
- `@switch`
- Class and style bindings
- Writing a custom attribute directive, and the `host` property
- Built-in pipes, pipe parameters, and chaining
- Writing a custom pipe with `transform()`

## 005 - Component Communication & Services
- `input()` for passing data from parent to child, including required inputs
- `output()` for emitting events from child to parent
- `model()` for two-way binding between parent and child
- Content projection with `<ng-content>`, including multi-slot projection with `select`
- When passing data up and down the tree becomes too burdensome
- Services that hold shared state in signals
- `providedIn: 'root'` and singleton services

## 006 - Lifecycle & Change Detection
- Lifecycle hooks: `ngOnInit`, `ngOnDestroy`, `ngAfterViewInit`
- `DestroyRef` for cleanup
- What change detection does: keeping the view in sync with state
- Zoneless change detection, and what triggers a view update
- How signals tell Angular exactly what changed

## 007 - Routing
- Defining routes and `provideRouter()`
- `<router-outlet>`, `routerLink`, and `routerLinkActive`
- Route parameters and reading them in a component
- Navigating in code with `Router`
- Redirect and wildcard routes
- Lazy-loading components with `loadComponent`
- Functional route guards

## 008 - RxJS
- Observables: streams of values over time, and how they differ from promises and signals
- Subscribing and unsubscribing, and why leaked subscriptions matter
- `pipe()` and operators, with `map` as the example
- `Subject` and `BehaviorSubject` for pushing values yourself
- The `async` pipe
- Signal interop: `toSignal()` and `toObservable()`

## 009 - HttpClient
- Making `HttpClient` available to the app
- GET, POST, PUT, and DELETE requests
- Typing responses
- Handling request errors
- Moving response data into signals
- Interceptors

## 010 - Forms
- Template-driven forms: `ngModel` and validation attributes
- Reactive forms: `FormControl`, `FormGroup`, and `FormBuilder`
- Built-in and custom validators
- Form state: valid, dirty, touched, and displaying errors
- Submitting a form

## 011 - Testing
- Running tests with `ng test` and Vitest
- `TestBed` and `ComponentFixture`
- Testing a component: rendering, querying the DOM, triggering events
- Testing a service
- Replacing dependencies with test doubles through providers
- Testing HTTP calls with `provideHttpClientTesting()`

---

## Sequencing Notes

- **DI sits with Components** because the injector hierarchy follows the component tree; unit 1 only points at the `providers` array in `app.config.ts`.
- **Signals and Data Binding are one unit** because signals hold the state and binding is how it reaches the template; neither demonstrates well alone.
- **Pipes join Control Flow & Directives** as template tools; a custom pipe and a custom directive pair naturally.
- **Services follow Component Communication** so shared-state services arrive as the answer to passing data through too many layers.
- **Lifecycle & Change Detection follows Communication** so there is a real component tree to reason about.
- **RxJS precedes HttpClient** because every HTTP call returns an observable.
- **RxJS operators are trimmed to `map`**; signals and `computed()` cover most of what other operators did.
- **Forms was added** as a gap: Data Binding's `[(ngModel)]` doesn't cover validation, form state, or submission.
- **Testing uses Vitest**, the CLI default for new projects since Angular 21; Karma is deprecated.
- **Cut:** Modules, Dynamic Components, Webpack, and Angular version history, as legacy or niche for a foundations course.