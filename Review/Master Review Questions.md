# Master Review Questions: Angular Foundations

## TypeScript and JavaScript Foundations

1. TypeScript's types are erased before the browser runs our code. What kinds of mistakes does the type system protect us from, and what kinds can it never catch?
2. Why should a component property that only its template reads be marked `protected` rather than `private`?
3. Decorators are described as configuration rather than behavior. What does `@Component` actually add to a class, and who uses that information?
4. Strict mode requires every property to be initialized. Why is frequent use of the definite assignment assertion (`!`) usually a sign that a type is wrong?
5. In JavaScript, what's the difference between two variables holding the same object and two objects with the same contents? Why does that distinction come up so often in Angular?

## Angular, SPAs and the CLI

1. A single-page application loads more JavaScript up front than a server-rendered site. What does it get in exchange, and what kind of application makes that trade worthwhile?
2. Angular is a framework rather than a library. What does that distinction mean, and what does a team gain from it?
3. Why does it matter which Angular version a tutorial, answer or existing codebase was written for, and how do we recognize older code?
4. Older Angular apps are built around `@NgModule`. What job did a module do, and what took over that job in a standalone app?
5. Trace what happens from the moment the browser loads `index.html` until the root component appears on screen.
6. None of our `.ts` files or HTML templates reach the browser. What happens to them during the build, and what does ahead-of-time compilation give us while we're developing?
7. Why does `ng serve` skip optimization, and why does that mean we should check a real build before deploying?
8. Why can an Angular app be deployed to any static file host, and why must that host be configured to return `index.html` for paths that don't match a file?

## Components and Templates

1. A component's template can only use the components, directives and pipes its class lists in `imports`. What does a project gain from requiring every component to declare this itself?
2. When the same component's tag appears twice on a page, how many instances of its class exist, and what does that mean for their data?
3. CSS is global by default. How does Angular keep a rule in one component's stylesheet from affecting elements in other components, and why do global styles still reach every component?
4. What does content projection let a component do that building all its markup in its own template can't, and how do we decide which approach a component needs?
5. What signals that part of a template should become its own component, and when is extracting one a mistake?

## Signals

1. Without a framework, why does keeping the screen in agreement with our data get harder as an app grows, and what does a declarative template move out of our code?
2. When we say a component "re-rendered," what actually happens to its DOM and its class instance?
3. Why does a plain property changed inside a click handler update the screen, while the same change made inside a `setTimeout` doesn't? How does a signal fix it?
4. Reading a signal is a function call rather than a property access. What does that call do besides return the current value?
5. A computed signal has no `set()` or `update()`. What does that guarantee about derived values?
6. An `effect()` that sets one signal from others works. Why is `computed()` the better tool for that, and what kind of work are effects meant for?

## Data Binding

1. How does a binding's punctuation tell us which way data flows between the class and the template?
2. Why does `disabled="false"` disable a button, while `[disabled]="false"` leaves it enabled?
3. Why does interpolating a value containing `<b>` tags show the tags as text instead of bold text?
4. Template expressions allow arithmetic, comparisons and method calls. Why does logic beyond simple arithmetic belong in a `computed()` signal on the class instead?
5. In an event binding, what does `$event` hold, and why does that differ between a DOM event and a component's output?
6. `[(ngModel)]` looks like a special kind of binding. What is it actually made of, and why does it name the signal without parentheses?
7. When is a template reference variable a better way to get a field's value than binding the field to a signal, and when isn't it?

## Control Flow, Directives and Pipes

1. `@if` adds and removes content rather than hiding it. How is that different from hiding an element with CSS, and what does it mean for a component inside the block?
2. Why does Angular require a `track` expression on every `@for`, and why is a unique id usually a better choice than `$index`?
3. Why are class bindings usually preferred to style bindings, and when is a style binding the right tool?
4. In what sense is a component a directive, and when does behavior call for a custom attribute directive instead of a component?
5. What is a directive's host, and how does the `host` property let a directive change it without touching the DOM directly?
6. Why format a value with a pipe in the template instead of storing the formatted string in the class, and when does a transformation belong in a `computed()` instead?
7. What does it mean that pipes are pure, and why does that make them cheap to use?

## Component Communication

1. What does "data flows down, events flow up" guarantee about who owns a piece of data, and why does that make components easier to debug and reuse?
2. Why is `input.required()` better than giving an input a default for data the component can't work without?
3. How does a child report something to its parent, and why should the output be named for what happened rather than for what the parent should do next?
4. `model()` lets a child write a value its parent owns. What is a model actually made of, and when is that exception to one-way flow justified?
5. An input signal is read-only, yet a child can still change its parent's data through it. How, and why is that a problem even when part of the screen updates?

## Services and Dependency Injection

1. What problems arise when a class creates its own dependencies with `new`, and how does dependency injection solve them?
2. Why can `inject()` only be called while an object is being constructed?
3. When a component calls `inject()`, how does Angular decide which instance of a service it receives?
4. Our own `@Service()` classes never appear in the `providers` array in `app.config.ts`, but framework features such as the router and `HttpClient` do. Why the difference?
5. How do we decide whether a piece of code belongs in a component or in a service, and what's the sign that shared data should move into one?
6. Why does sharing state through a service depend on the service being a singleton?
7. Why does a service keep its writable signal private and expose a read-only view and methods instead?
8. When is providing a service at the component level the right choice, and what goes wrong when a service is added to `providers` "to make sure it's available"?
9. Why does a configuration object need an injection token to be injected, and what does a token offer over simply exporting a constant?

## Lifecycle Hooks and Change Detection

1. Why does a component start its work in `ngOnInit` rather than in its constructor?
2. Why does a `setInterval` started by a component keep running after the component is destroyed, and how do `ngOnDestroy` and `DestroyRef` prevent that?
3. Why does code that needs the component's rendered elements belong in `ngAfterViewInit`?
4. With signal inputs, why is a value derived from an input better expressed as a `computed()` than recalculated in a lifecycle hook?
5. Components are OnPush by default in Angular 22. What gives an OnPush component a reason to be checked, and why is it safe for Angular to skip it otherwise?

## Routing

1. Why do links inside an Angular app use `routerLink` rather than a plain `href`?
2. Routes are matched in order, and the first match wins. What does that mean for where the `**` wildcard route goes, and for an empty-path redirect?
3. The router reuses a component when only its route parameter changes. Why does that make `computed()` the right way to derive data from the parameter?
4. When does a value belong in a query parameter rather than a route parameter?
5. When should navigation be done with `Router.navigate()` instead of a link?
6. What do child routes give a section of an app that separate top-level routes wouldn't?
7. What does lazy loading change about when a route's code reaches the browser, and which routes are worth loading lazily?
8. Why is a route guard a better place for an access check than the target component's `ngOnInit`, and why should a blocking guard usually return a `UrlTree` rather than `false`?
9. Why is a route guard not a security measure, and what is it actually for?

## Observables and HttpClient

1. Signals and observables both represent values that change. Why does Angular represent an HTTP request as an observable, and how do the two fit together in a component?
2. Why is a `post()` call that nobody subscribes to never sent, and why is that mistake easy to miss?
3. When is `toSignal()` the better way to consume an HTTP observable, and when is `subscribe()`?
4. Why does a `subscribe()` to an HTTP request need no cleanup, while a `subscribe()` to `Router.events` does?
5. Why should a service return observables from its HTTP methods rather than subscribing to them itself, and what does `pipe()` let it do before returning one?
6. Why is `catchError(() => of([]))` often the wrong way to handle a failed request for a list, and what does an error's `status` tell us?
7. What does `httpResource()` give a component that `toSignal()` doesn't, and why must a template check `error()` before reading `value()`?
8. What does an interceptor give us that adding a header in each service method wouldn't, and why does it pass `req.clone()` to `next()` instead of changing `req`?

## Forms

1. Why should a validation error wait until its field is touched, rather than appear whenever the field is invalid, and why isn't `dirty` enough?
2. A reactive form is an object built in the class. What does that let us do that a template-driven form doesn't?
3. How do we choose between template-driven, reactive and signal forms?

## Testing

1. A test suite passes before a change and still passes after it. What does that tell us about the change, and what doesn't it?
2. What role do `describe`, `it` and `expect` each play, and why should each `it` check one behavior with a name that reads as a sentence?
3. Why should every test get its own fresh setup from `beforeEach`, rather than sharing objects with the tests before it?
4. What does `TestBed` provide that a component or service needs before we can test it, and why do we get a service with `TestBed.inject()` rather than `new`?
5. Why does a component test check the rendered DOM rather than the values in the component's signals, and why must it `await fixture.whenStable()` before reading it?
6. What goes wrong when a component test uses a service that sends real HTTP requests, and how does a test double reach the component instead?
7. How does `HttpTestingController` let us test a service's HTTP call without a server?
