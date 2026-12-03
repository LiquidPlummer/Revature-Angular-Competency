# What Angular Is

**Angular** is a framework for building web applications that run in the browser. We write components in TypeScript and HTML, Angular compiles them into JavaScript, and the browser runs the result. What we ship is a **single-page application** — one HTML page whose content Angular rewrites as we navigate, rather than a set of separate pages the server hands over one at a time.

That sentence hides most of what makes Angular worth learning, so let's unpack it.

---

## The Single-Page Application Model

To see what Angular changes, it helps to remember what the browser does without it.

In a **traditional server-rendered site**, every navigation is a round trip. We click a link, the browser discards the current page entirely, sends a request, waits, and paints whatever HTML comes back. The server owns the markup. Each page is a fresh start — the browser's memory of the last page is gone, and any JavaScript state along with it.

In a **single-page application (SPA)**, the browser loads one HTML document, once. That document is nearly empty:

```html
<body>
  <app-root></app-root>
  <script src="main.js" type="module"></script>
</body>
```

*The entire visible application gets built by JavaScript inside `<app-root>` — the HTML file the server sends contains almost no content of its own.*

From there, JavaScript takes over. It builds the DOM, responds to clicks, fetches data from an API, and swaps out sections of the page as we navigate. The URL still changes — Angular updates it deliberately, so links and the back button behave the way people expect — but the browser never throws the page away and reloads. There's no white flash, no re-download of the application, and our state survives navigation.

The tradeoff is real, and worth naming up front. A SPA sends more JavaScript on the first load, which makes that first paint slower than a plain HTML page. In exchange, every interaction afterward is fast, because the app is already in memory and only needs data, not markup. For applications people keep open and work inside — dashboards, admin consoles, internal tools — that trade is usually a good one. For a mostly-static content site, it usually isn't.

### What the Browser Actually Loads

Worth being concrete, because this detail explains a lot later on:

1. The browser requests our site and receives `index.html` — small, mostly empty.
2. That file references JavaScript and CSS bundles. The browser downloads them.
3. The JavaScript runs, finds `<app-root>`, and builds the real UI inside it.
4. The app requests data from APIs as needed and renders it.

Steps 3 and 4 are where our code lives. The server that hosted `index.html` did nothing but hand over static files — it never rendered our UI. We'll return to this when we cover building and deploying, because it has a pleasant consequence: an Angular app can be hosted anywhere that serves static files, with no application server involved.

---

## Framework vs. Library

We'll hear Angular called a **framework** and React called a **library**. That distinction isn't marketing — it describes who is in control.

A **library** is something we call. We decide the structure of our application and reach for the library when we need it. We're in charge; the library is a tool on the shelf.

A **framework** is something that calls us. It defines the shape of the application, and we fill in the pieces. Angular decides when our component is created, when its template re-renders, and when it's destroyed. We write the code that runs at those moments.

This is often called **inversion of control**, and it's the core of what a framework does for us.

### What Angular Decides For Us

React gives us a rendering library and leaves the rest open — routing, HTTP, forms, and build tooling are separate packages we choose and assemble ourselves. Angular ships opinions:

| Concern | Angular's answer |
|---|---|
| Language | TypeScript, with strict type checking on by default |
| UI structure | Components: a template, a class, and scoped styles |
| Navigation | The built-in Angular Router |
| HTTP | `HttpClient`, provided by the framework |
| Forms | Reactive, template-driven, and signal forms — all built in |
| Sharing logic | Services plus dependency injection |
| Build and tooling | The Angular CLI |
| Project layout | Generated for us, with a conventional structure |

The cost is that Angular asks us to learn more before we're productive — there's more framework in front of us. The benefit is consistency. Two Angular projects at two different companies look substantially alike, and a developer moving between them already knows where things live and what they're called. On a team, in a codebase that will outlive its original authors, that predictability is the whole point.

---

## Release Cadence and Versioning

Angular ships a **major version every six months**, in roughly May and November. The version numbers get large — Angular 17, 18, 19, 20, and onward — but a major bump doesn't mean the framework was rewritten. It means the team's six-month window closed. Most upgrades are routine.

Each major release is supported for about 18 months: roughly 6 months of active support (bug fixes and features), then 12 months of long-term support (critical and security fixes only).

Angular provides `ng update`, a CLI command that upgrades dependencies and runs **schematics** — automated code migrations that rewrite our source to match the new version's APIs. A significant share of upgrade work is done for us.

There's one more distinction worth internalizing early. Alongside stable APIs, Angular ships features marked **developer preview** or **experimental**. These are usable and documented, but their API may change in a later release without the usual deprecation cycle. Adopting one means accepting that we may have to adjust our code at upgrade time. That's often a fine trade — just make it knowingly.

### Reading Version-Specific Docs

This matters more in Angular than in most ecosystems, because Angular has changed substantially in recent years. Several things we'll learn in these notes — standalone components, signals, built-in control flow — either didn't exist or weren't the default a few versions ago. Meanwhile the internet is full of tutorials written against older Angular, and the code in them isn't so much wrong as *dated*.

A few habits that save real time:

- **Know the version we're on.** Run `ng version` inside the project. Everything we read should be checked against that number.
- **Use the official docs at `angular.dev`.** That's the current documentation site. The older `angular.io` covers legacy Angular; if a search result lands us there, treat it as historical.
- **Learn the tells of older material.** `NgModule` and `@NgModule`, `*ngIf` and `*ngFor`, an `app.module.ts` file, `@Input()`/`@Output()` decorators — all of these still work, but they mark an article as predating the current defaults. We'll cover the modern equivalents, and the older forms too, because plenty of real codebases still use them.
- **Prefer the changelog over guesswork.** When something in a tutorial doesn't exist in our version, Angular's release notes usually say what replaced it.

---

## Key Takeaways

- Angular builds single-page applications: the browser loads one nearly-empty HTML file, and JavaScript constructs and updates the UI from there.
- SPAs pay a larger first load in exchange for fast later interactions and state that survives navigation.
- Angular is a framework, not a library — it controls the application lifecycle and calls our code, rather than waiting for us to call it.
- Angular decides language, structure, routing, HTTP, forms, and tooling for us: less freedom, more consistency across teams and projects.
- Majors ship every six months with about 18 months of support, and `ng update` automates much of the migration work.
- Angular has changed significantly in recent versions. Check material against `ng version`, and prefer `angular.dev` over older sources.
