# Angular Foundations

A foundations course in building web applications with **Angular 22**. It runs from the Angular CLI and a first component through signals, templates, services, routing, HTTP and forms, and ends with unit testing. It's ten units, about 35 hours in all, and assumes working knowledge of HTML, CSS and JavaScript. A TypeScript pre-read at the start of unit 001 covers the rest.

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

| Unit | Topics | Guided example | Labs | Time |
|---|---|---|---|---|
| [001 - CLI and Hello World](001%20-%20CLI%20and%20Hello%20World/) | TypeScript for Angular (pre-read), what Angular is, the Angular CLI, project anatomy and bootstrapping, building the app | [ANG-GCE-HELLO](001%20-%20CLI%20and%20Hello%20World/Guided%20Examples/001%20-%20Hello%20World%20%28ANG-GCE-HELLO%29/) | none: the guided example is the hands-on part | ~3 h |
| [002 - Components and Dependency Injection](002%20-%20Components%20and%20Dependency%20Injection/) | Components, content projection, dependency injection | [ANG-GCE-COMPONENTS](002%20-%20Components%20and%20Dependency%20Injection/Guided%20Examples/001%20-%20Components%20and%20DI%20%28ANG-GCE-COMPONENTS%29/) | [Components](002%20-%20Components%20and%20Dependency%20Injection/Labs/001%20-%20Components/) | ~3 h |
| [003 - Signals and Data Binding](003%20-%20Signals%20and%20Data%20Binding/) | How Angular updates the screen, signals, data binding | [ANG-GCE-SIGNALS](003%20-%20Signals%20and%20Data%20Binding/Guided%20Examples/001%20-%20Signals%20and%20Data%20Binding%20%28ANG-GCE-SIGNALS%29/) | [Data Binding](003%20-%20Signals%20and%20Data%20Binding/Labs/001%20-%20Data%20Binding/) | ~3.5 h |
| [004 - Control Flow, Directives and Pipes](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/) | Built-in control flow, attribute directives, pipes | [ANG-GCE-DIRECTIVES](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Guided%20Examples/001%20-%20Control%20Flow,%20Directives%20and%20Pipes%20%28ANG-GCE-DIRECTIVES%29/) | [Control Flow](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Labs/001%20-%20Control%20Flow/), [Pipes and Directives](004%20-%20Control%20Flow,%20Directives%20and%20Pipes/Labs/002%20-%20Pipes%20and%20Directives/) | ~4 h |
| [005 - Component Communication and Services](005%20-%20Component%20Communication%20and%20Services/) | Inputs, outputs and models; services and shared state; the injector hierarchy | [ANG-GCE-SERVICES](005%20-%20Component%20Communication%20and%20Services/Guided%20Examples/001%20-%20Component%20Communication%20and%20Services%20%28ANG-GCE-SERVICES%29/) | [Parent-Child Communication](005%20-%20Component%20Communication%20and%20Services/Labs/001%20-%20Parent-Child%20Communication/), [Services](005%20-%20Component%20Communication%20and%20Services/Labs/002%20-%20Services/) | ~4 h |
| [006 - Lifecycle and Change Detection](006%20-%20Lifecycle%20and%20Change%20Detection/) | Lifecycle hooks, change detection | [ANG-GCE-LIFECYCLE](006%20-%20Lifecycle%20and%20Change%20Detection/Guided%20Examples/001%20-%20Lifecycle%20and%20Change%20Detection%20%28ANG-GCE-LIFECYCLE%29/) | [Lifecycle Hooks](006%20-%20Lifecycle%20and%20Change%20Detection/Labs/001%20-%20Lifecycle%20Hooks/) | ~2.5 h |
| [007 - Routing](007%20-%20Routing/) | Routes and navigation, lazy loading, route guards | [ANG-GCE-ROUTING](007%20-%20Routing/Guided%20Examples/001%20-%20Routing%20%28ANG-GCE-ROUTING%29/) | [Routing](007%20-%20Routing/Labs/001%20-%20Routing/), [Route Guards](007%20-%20Routing/Labs/002%20-%20Route%20Guards/) | ~4 h |
| [008 - HttpClient](008%20-%20HttpClient/) | Observables for HTTP, making requests, errors and async state, interceptors | [ANG-GCE-HTTP](008%20-%20HttpClient/Guided%20Examples/001%20-%20HttpClient%20%28ANG-GCE-HTTP%29/) | [HttpClient](008%20-%20HttpClient/Labs/001%20-%20HttpClient/) | ~4 h |
| [009 - Forms](009%20-%20Forms/) | Template-driven forms, reactive forms, signal forms | [ANG-GCE-FORMS](009%20-%20Forms/Guided%20Examples/001%20-%20Forms%20%28ANG-GCE-FORMS%29/) | [Forms](009%20-%20Forms/Labs/001%20-%20Forms/) | ~3 h |
| [010 - Testing](010%20-%20Testing/) | Running tests with Vitest, testing components, testing services and HTTP | [ANG-GCE-TESTING](010%20-%20Testing/Guided%20Examples/001%20-%20Testing%20%28ANG-GCE-TESTING%29/) | [Testing](010%20-%20Testing/Labs/001%20-%20Testing/) | ~3.5 h |

*The ten units in order. Times are planning estimates covering the notes, the guided example, the labs and the review questions; unit 001 includes about an hour for the pre-read.*

---

## Beyond This Course

These topics come up in real Angular work but are outside the foundations course:

- `FormArray` and dynamic forms
- State management, including NgRx
- Server-side rendering and hydration
- Deployment and CI/CD
- Advanced routing: resolvers, `canMatch` and `canDeactivate`
- RxJS beyond HTTP: `switchMap` and other operators, `Subject` and `BehaviorSubject`, `toObservable()`
