# Answer Key: CLI and Hello World

## 000 - TypeScript for Angular (pre-read)

**Q1:** TypeScript's types are erased before the browser runs our code. Given that, what kinds of mistakes does the type system protect us from, and what kinds can it never catch?

**A:** Types are checked at **compile time**, so they catch mistakes visible in the source: misspelled properties, functions called with the wrong arguments, values that might be `null` or `undefined` but aren't handled, and (in Angular) template bindings that don't match the component. They can't catch anything that only exists at **runtime**, most importantly data from outside the program. If an API returns a different shape than our interface describes, nothing checks it once the code is running.

Discussion point: this is why a typed API response can still fail strangely deep inside the app. The types documented an assumption; they didn't enforce it. Angular also type-checks templates, which extends compile-time protection to the HTML.

---

**Q2:** Why should a component property that only its template reads be marked `protected` rather than `private`?

**A:** A component's template can read `public` and `protected` members but not `private` ones. `protected` is the narrowest modifier the template can still see, so it keeps the member out of the class's public surface while leaving it usable in the template. Using `private` for genuinely internal helpers then documents that the template doesn't touch them.

```typescript
export class Cart {
  protected items: string[] = [];      // template can read this
  private taxRate = 0.08;              // template cannot
}
```

---

**Q3:** When we call `http.get<Product[]>(...)`, the result is treated as a `Product[]` from then on. Why is that a promise we're making to the compiler rather than something it has verified?

**A:** `HttpClient` can't know what an endpoint returns. The **type parameter** tells the compiler what to assume, and from then on the result is typed downstream: autocomplete works and misspelled properties are errors. But no check happens when the response arrives. Types are erased, so if the server sends something else, the code runs with the wrong data and fails later. Validating responses at runtime is a separate concern.

---

**Q4:** Decorators are described as configuration rather than behavior. What does `@Component` actually add to a class, and who uses that information?

**A:** A **decorator** attaches **metadata** to a class. Without `@Component`, `ProductList` is an ordinary TypeScript class that Angular has no reason to care about. The decorator records that it's a component, its selector, its template, and its styles. Angular reads that metadata at build time and generates the code that creates and renders the component. Defining the class doesn't do anything by itself.

---

**Q5:** Why is frequent use of the definite assignment assertion (`!`) usually a sign that a type is wrong?

**A:** Strict mode requires properties to be initialized. The `!` tells the compiler a property will be assigned before use even though it can't see where, which switches the check off for that property. Sometimes that's necessary, but usually there's a more honest option: give the property an initial value (`= []`), or mark it optional (`?`) so the type admits it may be `undefined` and the compiler makes us handle that. Reaching for `!` often means the type claims more certainty than the code has.

---

## 001 - The DOM and Single-Page Apps

**Q1:** When JavaScript changes a DOM object, the page on screen changes, yet the HTML file the server sent stays exactly the same. Why?

**A:** The browser doesn't render HTML text directly. It parses the HTML into the **DOM**, a tree of objects, and draws the page from that tree. From then on the DOM is the source of what's displayed; the HTML was only its starting point. JavaScript changes the tree in memory, the browser repaints to match, and the file on the server is never involved.

Discussion point: View Page Source shows the HTML that arrived; the Elements panel in the dev tools shows the live DOM. In any single-page application the two look very different.

---

**Q2:** How does a single-page application move between "pages" without requesting a new page from the server, and why do the back button and bookmarks still work?

**A:** A **single-page application** loads one document once, and "navigating" means JavaScript changing part of that document's DOM: showing one section and hiding another, or building new content. The app also changes the URL as it goes, without a request. In the primer, hash links change `location.hash`, and a `hashchange` listener shows the matching view. Because the URL really changes, the browser's history records it, so Back and bookmarks work.

```javascript
function showView() {
  const current = location.hash.slice(1) || 'catalog';
  for (const view of document.querySelectorAll('.view')) {
    view.classList.toggle('hidden', view.id !== current);
  }
}
window.addEventListener('hashchange', showView);
```

Discussion point: a traditional site discards the page and every JavaScript variable on each navigation. Angular's router does the same job as this listener, with clean URLs instead of hashes.

---

**Q3:** When we update the page by hand, why can a change to our data leave the screen out of date without any error, and why does that risk grow as an application adds features?

**A:** Changing a variable changes only the variable. The DOM is a separate copy of the same information, so every code path that changes the data must also find and update every element that displays it. Forget one, and the data is correct while the screen is stale; nothing checks that the two agree, so nothing errors. Each new place that shows a value, and each new feature that changes it, adds more updates to remember: **state and DOM drift apart**.

Discussion point: this is the problem frameworks exist to solve. Angular lets us describe what the screen should show for the current data and keeps the DOM matching it.

---

## 002 - What Angular Is

**Q1:** A single-page application loads more JavaScript up front than a server-rendered site. What does it get in exchange, and what kind of application makes that trade worthwhile?

**A:** A **single-page application (SPA)** loads one HTML document and its JavaScript once. After that, navigation doesn't discard the page: JavaScript swaps sections in place and fetches only data, not markup. Interactions are fast, there's no full reload, and application state survives navigation. The cost is a slower first paint. The trade suits applications people keep open and work inside, such as dashboards, admin consoles, and internal tools. It usually doesn't suit a mostly static content site.

---

**Q2:** What does "inversion of control" mean, and how does it explain why Angular is called a framework rather than a library?

**A:** With a **library**, our code is in charge and calls the library when it needs it. With a **framework**, the framework defines the application's shape and calls our code at the right moments. That reversal is **inversion of control**. Angular decides when a component is created, when its template re-renders, and when it's destroyed; we write the code that runs at those points.

---

**Q3:** Angular decides our language, structure, routing, HTTP, forms, and tooling. What does a team gain from giving up that freedom?

**A:** **Consistency.** Two Angular projects at different companies look substantially alike, so a developer moving between them already knows where things live and what they're called. In a codebase that outlives its original authors, that predictability matters more than the flexibility given up. The cost is a steeper start, because there's more framework to learn before being productive.

Discussion point: contrast React, which provides rendering and leaves routing, HTTP, forms, and build tooling to packages each team chooses and assembles, so no two React projects are quite alike.

---

**Q4:** Why does it matter which Angular version a tutorial or article was written for, and how can we tell when one is out of date?

**A:** Angular has changed substantially in recent versions, and a new major version ships every year. Standalone components, signals, and built-in control flow either didn't exist or weren't the default a few versions ago, so older material teaches patterns that still work but are dated. We check our own version with `ng version` and prefer the current docs at `angular.dev` (`angular.io` is legacy). Tells of older material include `@NgModule` and `app.module.ts`, `*ngIf`/`*ngFor`, and the `@Input()`/`@Output()` decorators.

---

## 003 - The Angular CLI

**Q1:** Why do we need Node.js on a development machine, but not on the server that hosts the finished application?

**A:** **Node.js is a build-time dependency, not a runtime one.** Angular apps are written in TypeScript, which browsers can't run, so something has to compile, bundle, and serve them during development. The CLI and its tooling run on Node, and npm installs the project's packages. The output of that work is plain HTML, JavaScript, and CSS, which the browser runs with no Node involved.

---

**Q2:** What does `ng generate` give a project beyond saving keystrokes?

**A:** **Consistency.** Generated files land in the expected place, follow the same naming conventions (`product-list.ts`, class `ProductList`, selector `app-product-list`), contain correct boilerplate, and come with a spec file. On a team, that's what lets anyone open any folder and know what they're looking at.

```bash
ng g c features/products/product-list
```

Discussion point: in Angular 22, generated names drop the old type suffixes. A component is `product-list.ts`, a service `course-catalog.ts`, and a pipe `seat-status-pipe.ts`. Associates who've seen older projects will expect `product-list.component.ts`.

---

## 004 - Project Anatomy and Bootstrapping

**Q1:** Trace what happens from the moment the browser loads `index.html` until the root component appears on screen. What does each step contribute?

**A:**
1. **`index.html`** loads. It contains an `<app-root>` element the browser doesn't recognize, so it renders an empty element. The build has injected the script tags.
2. **`main.ts`** runs: the first line of our code. It names the root component and the application configuration.
3. **`bootstrapApplication()`** creates the **root injector** and registers the providers from `appConfig`, creates the root component, finds the element matching its selector, and renders the template there.
4. **The root component** renders, its template contains other components, and the component tree unfolds from there.

```typescript
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

`bootstrapApplication()` returns a Promise, so startup failures surface in the `.catch()`.

---

**Q2:** How does Angular decide which element on the page to render the root component into, and what follows from that?

**A:** Through the **selector**, and nothing else. Angular reads the root component's `@Component` metadata, finds `selector: 'app-root'`, and searches the document for a matching element. Two consequences follow:
- If the selector and the tag in `index.html` don't match, there's nothing to render into. The page stays blank, and the only clue is an `NG05104` error in the console ("The selector … did not match any elements").
- The tag name isn't special. `app-root` is a convention; the `app-` prefix just keeps our elements from colliding with real HTML ones.

---

**Q3:** Angular registers its own services, such as the router, without any help from the app. Why does `app.config.ts` still need `provideRouter(routes)`?

**A:** Registering the `Router` service isn't the same as configuring it. The framework can create a router on its own, but it can't know which **routes** this app has. `provideRouter(routes)` returns the **providers** that hand the router our route list and set it to work, in one call. The `provide*()` calls in `app.config.ts` are the app's **configuration**: the part only the app can supply.

Discussion point: in Angular 22, `inject(Router)` works even without `provideRouter()`; the router simply knows no routes. The same holds for `HttpClient` and `provideHttpClient()`, which earlier versions required. Services that are never injected are left out of the bundle either way. In older code, the same setup was done by adding modules such as `RouterModule.forRoot(routes)` and `HttpClientModule` to an `@NgModule`'s `imports`.

---

**Q4:** Why does organizing an application by feature hold up better as it grows than organizing it by file type?

**A:** Grouping by type (`components/`, `services/`, `models/`) scatters one feature across several directories and hides which files belong together. Grouping by **feature** keeps everything an area needs in one folder, so new work starts in one place and removing a feature means removing a folder. The usual layout adds `core/` for app-wide singletons and `shared/` for reusable pieces with no feature knowledge.

Discussion point: don't impose it on a tiny project. Reorganize when finding files starts to take effort.

---

## 005 - Building the App

**Q1:** None of our `.ts` files or HTML templates reach the browser. What happens to them during the build?

**A:** They're input to a compiler. TypeScript is compiled to JavaScript with its types erased. Templates become JavaScript functions that create and update the DOM. Decorators are replaced by generated code. Component CSS is rewritten with scoped selectors. Dozens of source files are bundled into a handful of output files in `dist/<project>/browser/`.

| We write | The browser gets |
|---|---|
| TypeScript classes | JavaScript, with the types erased |
| HTML templates | JavaScript functions that create the DOM |
| `@Component` decorators | Generated code, decorators gone |
| Component CSS files | Styles with rewritten, scoped selectors |

---

**Q2:** What is ahead-of-time compilation, and what benefit does it give us while we're developing?

**A:** **Ahead-of-time (AOT) compilation** translates templates, with syntax such as `{{ }}`, `[prop]`, `(event)` and `@if`, into JavaScript at build time rather than in the browser. The browser gets code that's ready to run, and the Angular compiler never ships. During development, the main benefit is that a template referring to something that doesn't exist fails the build instead of quietly rendering a blank space at runtime.

Discussion point: the GCE demonstrates this by misspelling a component's tag, which produces `NG8001: '…' is not a known element` at build time.

---

**Q3:** Why do built filenames include a hash such as `main-RZKFZZBR.js`?

**A:** **Cache busting.** The hash is derived from the file's content. When the code changes, the filename changes, so browsers fetch the new file instead of reusing a stale cached copy. When nothing changes, the name stays the same and the cached copy is reused. The build writes these names into `index.html` itself, so we never manage them by hand.

---

**Q4:** Why does `ng serve` skip optimization, and why does that mean we should check a real build before deploying?

**A:** `ng serve` optimizes for the time between saving a file and seeing the result. Shrinking and combining code is slow, so it skips that work, builds into memory, and rebuilds on every change. `ng build` does the full optimization and writes to `dist/`. Because the two builds differ, the dev server isn't representative of production: sizes and performance differ, and some problems only appear in a real build. Before deploying, we build and serve the output locally.

```bash
ng build
npx http-server dist/my-app/browser
```

---

**Q5:** Why can an Angular application be hosted on any static file host, with no application server?

**A:** The build output is only static HTML, JavaScript, and CSS. The server's only job is handing those files over; all rendering happens in the browser. So a storage bucket behind a CDN, Netlify, GitHub Pages, nginx, or any similar host works. Node built the app, but it has no role in serving it.

---

**Q6:** Once an application has routes, why must its host be configured to return `index.html` for paths that don't match a file?

**A:** Routes such as `/courses/42` exist only inside the application's JavaScript. Navigating within the running app works, because the router handles the URL without asking the server. But loading that URL directly (a refresh, a bookmark, a shared link) asks the server for a file at that path, and there isn't one, so the server returns **404**. Configuring an **SPA fallback** ("rewrite to `index.html`") makes the server return the app's page for any unknown path, and the router takes over from there.

Discussion point: `ng serve` does this fallback automatically, which is why the problem first appears after deployment.
