# Angular Foundations

A foundations course in building web applications with **Angular 22**. It runs from the Angular CLI and a first component through signals, templates, services, routing, HTTP and forms, and ends with unit testing. It's ten units, about 36 hours in all, and assumes working knowledge of HTML, CSS and JavaScript. A TypeScript pre-read at the start of unit 001 covers the rest.

Every example, lab and guided example uses the same small domain: a **course catalog**, where a course has a title, an instructor, a start date, a tuition and a number of seats left.

---

## How a Unit Is Organized

Each unit is one lesson, in one folder:

```
<Unit>/
├── Notes/              the reading, one numbered file per topic
├── Guided Examples/    a finished app with a README that walks through the unit in code
├── Labs/               hands-on projects to build, one or two per unit
└── Review/             Reading Questions.md
```

*The folders inside every unit.*

A typical path through a unit:

1. **Learn the concepts**, from a live session or on our own. The **notes** explain each topic in depth. The **guided example** teaches the same concepts by walking through a working app: run it, read the code it points to, and try the small experiments it suggests. When a unit isn't presented live, the guided example takes the place of the lecture and demo.
2. **Build something** in the **labs**. Each lab is a standalone project with a starter already in place and step-by-step instructions, and ends with optional exercises for extra practice.
3. **Check understanding** with the **reading questions**, which ask *why* things work the way they do rather than what they're called.

Units build on each other, so they're meant to be taken in order. Every lab and guided example is its own complete project, though, so no project depends on finishing an earlier one.

---

## Setup

| Software | Version |
|---|---|
| Node.js | ^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0 |
| Angular CLI | 22.x |
| JDK | 21 or later, from unit 008 on |

*What the course needs installed. Supported Node.js versions for each Angular release are listed at `angular.dev/reference/versions`.*

```bash
npm install -g @angular/cli
```

*Installing the Angular CLI globally.*

Every lab and guided example runs the same way. From its folder:

```bash
npm install
ng serve
```

*Installing the project's dependencies, then starting the development server at `http://localhost:4200`.*

### The Course API

From unit 008 on, the apps load and save their data through the **[Course API](Course%20API/)**, a small Spring Boot service in this repository. From the `Course API` folder:

```bash
./mvnw spring-boot:run
```

*Starting the API on `http://localhost:8080`. On Windows, use `mvnw spring-boot:run` in Command Prompt, or `.\mvnw spring-boot:run` in PowerShell.*

It keeps its data in memory, so restarting it resets the catalog to its five starting courses. Its [README](Course%20API/README.md) lists the endpoints. Units 001–007 don't need it; their apps keep their data in services.

---

## Units

Take the units in order. Each section below links to everything in that unit, in the order we work through it.

| Unit | Topics | Time |
|---|---|---|
| [001 - CLI and Hello World](#001---cli-and-hello-world) | TypeScript pre-read, the DOM and single-page apps, what Angular is, the Angular CLI, project anatomy and bootstrapping, building the app | ~3.75 h |
| [002 - Components and Dependency Injection](#002---components-and-dependency-injection) | Components, dependency injection, providers and the injector hierarchy | ~3.75 h |
| [003 - Signals and Data Binding](#003---signals-and-data-binding) | How Angular updates the screen, signals, data binding, change detection | ~4.25 h |
| [004 - Control Flow, Directives and Pipes](#004---control-flow-directives-and-pipes) | Built-in control flow, attribute directives, pipes | ~4 h |
| [005 - Component Communication and Services](#005---component-communication-and-services) | Inputs, outputs and models; content projection; services and shared state | ~4 h |
| [006 - Component Lifecycle](#006---component-lifecycle) | Lifecycle hooks | ~1.75 h |
| [007 - Routing](#007---routing) | Routes and navigation, lazy loading, route guards | ~4 h |
| [008 - HttpClient](#008---httpclient) | Observables for HTTP, making requests, errors and async state, interceptors | ~4 h |
| [009 - Forms](#009---forms) | Template-driven forms, reactive forms, signal forms | ~3 h |
| [010 - Testing](#010---testing) | Running tests with Vitest, testing components, testing services and HTTP | ~3.5 h |

*The ten units. Times are planning estimates covering the notes, the guided example, the labs and the reading questions; unit 001 includes about an hour for the pre-read.*

### 001 - CLI and Hello World

**Notes**

- [000 - TypeScript for Angular (pre-read)](001%20-%20CLI%20and%20Hello%20World/Notes/000%20-%20TypeScript%20for%20Angular%20%28pre-read%29.md)
- [001 - The DOM and Single-Page Apps](001%20-%20CLI%20and%20Hello%20World/Notes/001%20-%20The%20DOM%20and%20Single-Page%20Apps.md)
- [002 - What Angular Is](001%20-%20CLI%20and%20Hello%20World/Notes/002%20-%20What%20Angular%20Is.md)
- [003 - The Angular CLI](001%20-%20CLI%20and%20Hello%20World/Notes/003%20-%20The%20Angular%20CLI.md)
- [004 - Project Anatomy and Bootstrapping](001%20-%20CLI%20and%20Hello%20World/Notes/004%20-%20Project%20Anatomy%20and%20Bootstrapping.md)
- [005 - Building the App](001%20-%20CLI%20and%20Hello%20World/Notes/005%20-%20Building%20the%20App.md)

**Guided examples:** [DOM Primer](001%20-%20CLI%20and%20Hello%20World/Guided%20Examples/001%20-%20DOM%20Primer/README.md), [Hello World](001%20-%20CLI%20and%20Hello%20World/Guided%20Examples/002%20-%20Hello%20World/README.md)

**Labs:** none; the guided examples are the hands-on part.

**Review:** [Reading Questions](001%20-%20CLI%20and%20Hello%20World/Review/Reading%20Questions.md)

### 002 - Components and Dependency Injection

**Notes**

- [001 - Components](002%20-%20Components%20and%20Dependency%20Injection/Notes/001%20-%20Components.md)
- [002 - Dependency Injection](002%20-%20Components%20and%20Dependency%20Injection/Notes/002%20-%20Dependency%20Injection.md)
- [003 - Providers and the Injector Hierarchy](002%20-%20Components%20and%20Dependency%20Injection/Notes/003%20-%20Providers%20and%20the%20Injector%20Hierarchy.md)

**Guided example:** [Components](002%20-%20Components%20and%20Dependency%20Injection/Guided%20Examples/001%20-%20Components/README.md)

**Labs:** [Components](002%20-%20Components%20and%20Dependency%20Injection/Labs/001%20-%20Components/README.md)

**Review:** [Reading Questions](002%20-%20Components%20and%20Dependency%20Injection/Review/Reading%20Questions.md)

### 003 - Signals and Data Binding

**Notes**

- [001 - How Angular Updates the Screen](003%20-%20Signals%20and%20Data%20Binding/Notes/001%20-%20How%20Angular%20Updates%20the%20Screen.md)
- [002 - Signals](003%20-%20Signals%20and%20Data%20Binding/Notes/002%20-%20Signals.md)
- [003 - Data Binding](003%20-%20Signals%20and%20Data%20Binding/Notes/003%20-%20Data%20Binding.md)
- [004 - Change Detection](003%20-%20Signals%20and%20Data%20Binding/Notes/004%20-%20Change%20Detection.md)

**Guided example:** [Signals](003%20-%20Signals%20and%20Data%20Binding/Guided%20Examples/001%20-%20Signals/README.md)

**Labs:** [Data Binding](003%20-%20Signals%20and%20Data%20Binding/Labs/001%20-%20Data%20Binding/README.md)

**Review:** [Reading Questions](003%20-%20Signals%20and%20Data%20Binding/Review/Reading%20Questions.md)

### 004 - Control Flow, Directives and Pipes

**Notes**

- [001 - Built-in Control Flow](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Notes/001%20-%20Built-in%20Control%20Flow.md)
- [002 - Attribute Directives](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Notes/002%20-%20Attribute%20Directives.md)
- [003 - Pipes](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Notes/003%20-%20Pipes.md)

**Guided example:** [Directives](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Guided%20Examples/001%20-%20Directives/README.md)

**Labs:** [Control Flow](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Labs/001%20-%20Control%20Flow/README.md), [Pipes and Directives](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Labs/002%20-%20Pipes%20and%20Directives/README.md)

**Review:** [Reading Questions](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Review/Reading%20Questions.md)

### 005 - Component Communication and Services

**Notes**

- [001 - Inputs, Outputs and Models](005%20-%20Component%20Communication%20and%20Services/Notes/001%20-%20Inputs,%20Outputs%20and%20Models.md)
- [002 - Content Projection](005%20-%20Component%20Communication%20and%20Services/Notes/002%20-%20Content%20Projection.md)
- [003 - Services and Shared State](005%20-%20Component%20Communication%20and%20Services/Notes/003%20-%20Services%20and%20Shared%20State.md)

**Guided example:** [Services](005%20-%20Component%20Communication%20and%20Services/Guided%20Examples/001%20-%20Services/README.md)

**Labs:** [Parent-Child Communication](005%20-%20Component%20Communication%20and%20Services/Labs/001%20-%20Parent-Child%20Communication/README.md), [Services](005%20-%20Component%20Communication%20and%20Services/Labs/002%20-%20Services/README.md)

**Review:** [Reading Questions](005%20-%20Component%20Communication%20and%20Services/Review/Reading%20Questions.md)

### 006 - Component Lifecycle

**Notes**

- [001 - Lifecycle Hooks](006%20-%20Component%20Lifecycle/Notes/001%20-%20Lifecycle%20Hooks.md)

**Guided example:** [Lifecycle](006%20-%20Component%20Lifecycle/Guided%20Examples/001%20-%20Lifecycle/README.md)

**Labs:** [Lifecycle Hooks](006%20-%20Component%20Lifecycle/Labs/001%20-%20Lifecycle%20Hooks/README.md)

**Review:** [Reading Questions](006%20-%20Component%20Lifecycle/Review/Reading%20Questions.md)

### 007 - Routing

**Notes**

- [001 - Routes and Navigation](007%20-%20Routing/Notes/001%20-%20Routes%20and%20Navigation.md)
- [002 - Lazy Loading](007%20-%20Routing/Notes/002%20-%20Lazy%20Loading.md)
- [003 - Route Guards](007%20-%20Routing/Notes/003%20-%20Route%20Guards.md)

**Guided example:** [Routing](007%20-%20Routing/Guided%20Examples/001%20-%20Routing/README.md)

**Labs:** [Routing](007%20-%20Routing/Labs/001%20-%20Routing/README.md), [Route Guards](007%20-%20Routing/Labs/002%20-%20Route%20Guards/README.md)

**Review:** [Reading Questions](007%20-%20Routing/Review/Reading%20Questions.md)

### 008 - HttpClient

**Notes**

- [001 - Observables for HTTP](008%20-%20HttpClient/Notes/001%20-%20Observables%20for%20HTTP.md)
- [002 - Making Requests](008%20-%20HttpClient/Notes/002%20-%20Making%20Requests.md)
- [003 - Errors and Async State](008%20-%20HttpClient/Notes/003%20-%20Errors%20and%20Async%20State.md)
- [004 - Interceptors](008%20-%20HttpClient/Notes/004%20-%20Interceptors.md)

**Guided example:** [HttpClient](008%20-%20HttpClient/Guided%20Examples/001%20-%20HttpClient/README.md)

**Labs:** [HttpClient](008%20-%20HttpClient/Labs/001%20-%20HttpClient/README.md)

**Review:** [Reading Questions](008%20-%20HttpClient/Review/Reading%20Questions.md)

### 009 - Forms

**Notes**

- [001 - Template-Driven Forms](009%20-%20Forms/Notes/001%20-%20Template-Driven%20Forms.md)
- [002 - Reactive Forms](009%20-%20Forms/Notes/002%20-%20Reactive%20Forms.md)
- [003 - Signal Forms](009%20-%20Forms/Notes/003%20-%20Signal%20Forms.md)

**Guided example:** [Forms](009%20-%20Forms/Guided%20Examples/001%20-%20Forms/README.md)

**Labs:** [Forms](009%20-%20Forms/Labs/001%20-%20Forms/README.md)

**Review:** [Reading Questions](009%20-%20Forms/Review/Reading%20Questions.md)

### 010 - Testing

**Notes**

- [001 - Running Tests with Vitest](010%20-%20Testing/Notes/001%20-%20Running%20Tests%20with%20Vitest.md)
- [002 - Testing Components](010%20-%20Testing/Notes/002%20-%20Testing%20Components.md)
- [003 - Testing Services and HTTP](010%20-%20Testing/Notes/003%20-%20Testing%20Services%20and%20HTTP.md)

**Guided example:** [Testing](010%20-%20Testing/Guided%20Examples/001%20-%20Testing/README.md)

**Labs:** [Testing](010%20-%20Testing/Labs/001%20-%20Testing/README.md)

**Review:** [Reading Questions](010%20-%20Testing/Review/Reading%20Questions.md)

---

## Beyond This Course

These topics come up in real Angular work but are outside the foundations course:

- `FormArray` and dynamic forms
- State management, including NgRx
- Server-side rendering and hydration
- Deployment and CI/CD
- Advanced routing: resolvers, `canMatch` and `canDeactivate`
- RxJS beyond HTTP: `switchMap` and other operators, `Subject` and `BehaviorSubject`, `toObservable()`
