# What Angular Is

**Angular** is a framework for building web applications that run in the browser. We write components in TypeScript and HTML, Angular compiles them into JavaScript, and the browser runs the result. What we ship is a **single-page application** — one HTML page whose content Angular rewrites as we navigate, rather than a set of separate pages the server hands over one at a time.

---

## The Single-Page Application Model

*The DOM and Single-Page Apps* switched between two views by hand. Here's the same model at the scale of a real application, and what it costs.

In a **traditional server-rendered site**, every navigation is a round trip. We click a link, the browser discards the current page entirely, sends a request, waits, and paints whatever HTML comes back. The server owns the markup. Each page is a fresh start — the browser's memory of the last page is gone, and any JavaScript state along with it.

In a **single-page application (SPA)**, the browser loads one HTML document, once. That document is nearly empty:

```html
<body>
  <app-root></app-root>
  <script src="main.js" type="module"></script>
</body>
```

*The entire visible application gets built by JavaScript inside `<app-root>` — the HTML file the server sends contains almost no content of its own.*

From there, JavaScript takes over, using the same DOM API we called by hand, only now Angular makes the calls. It builds the DOM, responds to clicks, fetches data from an API, and swaps out sections of the page as we navigate. The URL still changes — Angular updates it deliberately, so links and the back button behave the way people expect — but the browser never throws the page away and reloads. There's no white flash, no re-download of the application, and our state survives navigation.

The tradeoff is real, and worth naming up front. A SPA sends more JavaScript on the first load, which makes that first paint slower than a plain HTML page. In exchange, every interaction afterward is fast, because the app is already in memory and only needs data, not markup. For applications people keep open and work inside — dashboards, admin consoles, internal tools — that trade is usually a good one. For a mostly-static content site, it usually isn't.

Notice what the server did in all this: it handed over `index.html` and the files it references, and nothing more. It never rendered our UI — the JavaScript did that in the browser, fetching data from APIs as it needed it. We'll trace that startup step by step in Project Anatomy and Bootstrapping.

---

## Framework vs. Library

We'll hear Angular called a **framework** and React called a **library**. That distinction isn't marketing — it describes who is in control.

A **library** is something we call. We decide the structure of our application and reach for the library when we need it. We're in charge; the library is a tool on the shelf.

A **framework** is something that calls us. It defines the shape of the application, and we fill in the pieces. Angular decides when our component is created, when its template re-renders, and when it's destroyed. We write the code that runs at those moments. This is often called **inversion of control**, and it's the core of what a framework does for us.

### What Angular Decides For Us

React gives us a rendering library and leaves the rest open — routing, HTTP, forms, and build tooling are separate packages we choose and assemble ourselves. Angular ships opinions:

| Concern | Angular's answer |
|---|---|
| Language | TypeScript, with strict type checking on by default |
| UI structure | Components: a template, a class, and scoped styles |
| Navigation | The built-in Angular Router |
| HTTP | `HttpClient`, provided by the framework |
| Forms | Template-driven, reactive, and signal forms — all built in |
| Sharing logic | Services plus dependency injection |
| Build and tooling | The Angular CLI |
| Project layout | Generated for us, with a conventional structure |

The cost is that Angular asks us to learn more before we're productive — there's more framework in front of us. The benefit is consistency. Two Angular projects at two different companies look substantially alike, and a developer moving between them already knows where things live and what they're called. On a team, in a codebase that will outlive its original authors, that predictability is the whole point.

---

## Reading Version-Specific Docs

Angular has changed substantially in recent years, and that matters more here than in most ecosystems. Several things we'll learn — standalone components, signals, built-in control flow — either didn't exist or weren't the default a few versions ago. Meanwhile the internet is full of tutorials written against older Angular, and the code in them isn't so much wrong as *dated*. Angular now ships a new major version once a year, so the gap between what we read and what we run keeps opening.

A few habits that save real time:

- **Know the version we're on.** Run `ng version` inside the project, and check everything we read against that number. These notes use Angular 22.
- **Use the official docs at `angular.dev`.** That's the current documentation site. The older `angular.io` covers legacy Angular; if a search result lands us there, treat it as historical.
- **Learn the tells of older material.** `@NgModule` and an `app.module.ts` file, `*ngIf` and `*ngFor`, `@Input()` and `@Output()` decorators — all of these still work, but they mark an article as predating the current defaults.
- **Prefer the changelog over guesswork.** When something in a tutorial doesn't exist in our version, Angular's release notes usually say what replaced it.

---

## Key Takeaways

- Angular builds single-page applications: the browser loads one nearly-empty HTML file, and JavaScript constructs and updates the UI from there.
- SPAs pay a larger first load in exchange for fast later interactions and state that survives navigation.
- Angular is a framework, not a library — it controls the application lifecycle and calls our code, rather than waiting for us to call it.
- Angular decides language, structure, routing, HTTP, forms, and tooling for us: less freedom, more consistency across teams and projects.
- Angular has changed significantly in recent versions. Check material against `ng version`, and prefer `angular.dev` over older sources.
