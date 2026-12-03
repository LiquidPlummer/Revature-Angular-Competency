# Building & the Bundle

An Angular project is TypeScript classes, HTML templates, decorators, and component stylesheets. Browsers understand none of it. `ng build` is the step that turns all of it into something a browser can run.

We haven't written most of those pieces yet — Fundamentals is where we build them. Knowing what happens to them at the end is worth having early, because it explains what we're actually shipping and answers a question that otherwise nags the whole way through: if the browser can't read any of this, what does it read?

---

## What `ng build` Produces

```bash
ng build
```

*Compiling the application for production into the `dist/` folder.*

The output:

```
dist/my-app/browser/
├── index.html
├── main-A7K2XQ9P.js
├── polyfills-B3M8FR2N.js
├── styles-C9L4PT6W.css
└── favicon.ico
```

*The built application — plain HTML, JavaScript, and CSS, plus whatever was in `public/`.*

That's it. **Static files.** No TypeScript, no Angular templates, no decorators, no `node_modules`. Just the three things browsers have always understood.

The hashes in the filenames (`main-A7K2XQ9P.js`) are content hashes for **cache busting**. Change the code and the hash changes, so browsers fetch the new file rather than serving a cached old one. Nothing changes, the hash stays, and the cached copy is reused. This is why `index.html` never references filenames we typed — the build writes those references itself.

---

## The Source Tree Is Not the App

This bears stating plainly, because it's the mental model that makes deployment make sense.

**Nothing in `src/` is shipped.** The browser never receives `product-list.ts`, never sees `product-list.html` as a file, and has no concept of a component folder. All of it was input to a compiler.

Concretely — and every row here is something we'll write in Fundamentals:

| We write | The browser gets |
|---|---|
| TypeScript classes | JavaScript, types erased |
| HTML templates | JavaScript functions that create DOM |
| `@Component` decorators | Generated code, decorators gone |
| Component CSS files | One stylesheet with rewritten scoped selectors |
| Dozens of source files | A handful of bundles |

Two consequences worth internalizing.

**TypeScript's types provide no runtime guarantees.** Types are erased, so nothing checks them once the app is running. When we start calling APIs in Fundamentals, this is why a server returning a string where our code declared an object produces no error at the boundary — just a strange failure somewhere later. Validating untrusted data at runtime is a separate job from typing it.

**Debugging production JavaScript is nothing like reading our source** — unless we ship source maps, covered below.

---

## `ng serve` vs. `ng build`

Both compile the app, and they optimize for opposite things.

| | `ng serve` | `ng build` |
|---|---|---|
| Output | Held in memory | Written to `dist/` |
| Optimization | Minimal, for speed | Full |
| Rebuilds | Incrementally on file change | Once |
| Source maps | Yes | Off by default |
| Bundle size | Large | As small as possible |
| Purpose | Development | Deployment |

`ng serve` skips optimization deliberately. Minifying and tree-shaking take time, and during development we care about the seconds between saving a file and seeing the result. It also serves original file names and source maps, so DevTools shows our actual TypeScript.

The practical warning: **`ng serve` output is not representative of production.** Bundle sizes are meaningless, performance is worse than the real thing, and a handful of bugs — particularly around production-only optimizations — appear only in a real build. Before deploying, build and serve the output locally:

```bash
ng build
npx http-server dist/my-app/browser
```

*Building and serving the production output locally to verify it behaves as expected.*

### Development and Production Configurations

`angular.json` defines both, and `ng build` uses production by default:

```bash
ng build                          # production
ng build --configuration development
ng serve --configuration production
```

*Selecting a build configuration explicitly — useful for reproducing a production-only problem with source maps available.*

---

## Ahead-of-Time Compilation

The most interesting thing the build does is compile **templates**.

An Angular template isn't HTML the browser parses. It contains `{{ }}`, `[prop]`, `(event)`, `@if`, `@for` — syntax only Angular understands. Something has to translate it.

That translation could happen in two places. **Just-in-Time (JIT)** compilation ships the template as a string along with the Angular compiler, and compiles it in the browser at startup. **Ahead-of-Time (AOT)** compilation does it at build time, shipping generated JavaScript.

Angular has used AOT for production builds for years, and it's the only option now. The template:

```html
<h1>{{ title }}</h1>
@if (isVisible) {
  <p>{{ message }}</p>
}
```

*A template as we write it, containing Angular-specific syntax.*

becomes JavaScript that creates elements, sets text, and updates them when values change. The details aren't something we need to read, and the consequences are:

**Faster startup.** No compilation at runtime — the browser downloads code that's ready to run.

**Smaller bundles.** The Angular compiler itself doesn't ship. It's a substantial piece of code that stays on the build machine.

**Template errors at build time.** A typo in a property name, or a template referring to something that doesn't exist, fails the build. With JIT these were runtime errors found by clicking through the app. Once we start writing templates in Fundamentals this becomes one of Angular's more useful habits: the template is compiled and type-checked like the rest of our code, so a broken binding is a build error rather than a blank space on the page.

**Safer output.** Templates become code at build time, so there's no runtime template evaluation to exploit.

---

## Bundling, Tree-Shaking, and Minification

Three optimizations, doing three different jobs.

### Bundling

Our source is many small files, each importing others. Sending hundreds of files means hundreds of HTTP requests, and each has overhead.

**Bundling** follows the import graph and combines everything into a few files. One request instead of hundreds.

Angular splits the output sensibly rather than producing one giant file — application code, polyfills, and vendor code are separate, so a change to our code doesn't invalidate the cached copy of Angular itself.

### Tree-Shaking

Applications import far more than they use. A utility library might export two hundred functions for the three we call.

**Tree-shaking** analyzes what's actually reachable from the entry point and discards the rest. The name is the image: shake the dependency tree and the dead branches fall off.

This is the reason behind a design choice we'll meet early in Fundamentals. Angular's features are **opt-in**: routing, HTTP, and animations are switched on by calling a function like `provideRouter()` or `provideHttpClient()` in the application's configuration, rather than being present by default.

At the time it looks like extra ceremony. Here is the payoff. Because those features are reached through a function we either call or don't, an app that never calls `provideHttpClient()` holds no reference to the HTTP layer — so tree-shaking removes the whole thing. **We only ship the parts of Angular we actually use.** When Fundamentals asks us to register a feature before using it, this is what that buys.

The same logic applies to services, which we'll also cover there: a service that registers itself and is injected nowhere has nothing pointing at it, so it disappears from the bundle too.

Tree-shaking works on static imports. Dynamic patterns — importing by a computed name, or reflection — defeat it, because the tool can't determine what's reachable.

### Minification

**Minification** shrinks the code without changing behavior: removing whitespace and comments, shortening local variable names, and simplifying expressions.

```javascript
// Before
function calculateTotal(products) {
  const subtotal = products.reduce((sum, product) => sum + product.price, 0);
  return subtotal * 1.08;
}

// After
function c(t){return t.reduce((s,p)=>s+p.price,0)*1.08}
```

*The same function before and after minification — behavior identical, size dramatically reduced.*

Note that `product.price` survives. Property names are part of the data contract and can't be renamed safely. Local names can, because nothing outside the function can see them.

Together the three typically reduce output by an order of magnitude versus unoptimized source. The build also compresses further with gzip or brotli at serve time.

---

## Reading the Build Output

`ng build` prints a summary:

```
Initial chunk files   | Names         |  Raw size | Estimated transfer size
main-A7K2XQ9P.js      | main          | 284.51 kB |                80.12 kB
polyfills-B3M8FR2N.js | polyfills     |  34.58 kB |                11.32 kB
styles-C9L4PT6W.css   | styles        |   8.94 kB |                 2.41 kB

                      | Initial total | 328.03 kB |                93.85 kB
```

*The build summary — raw size is the file on disk, transfer size is what the browser downloads compressed.*

**Transfer size is the number that matters.** It's what actually crosses the network. Raw size matters for parse and execution time, which is significant on low-end devices.

The chunks:

- **`main`** — our application code plus the Angular it uses
- **`polyfills`** — compatibility shims for older browsers
- **`styles`** — global stylesheets only; the per-component styles we'll write in Fundamentals get embedded in the JavaScript instead
- **Numbered chunks** — sections of the app downloaded on demand rather than up front

"Initial" means downloaded before the app can start. Those numbered chunks are listed separately and don't count against it — that's **lazy loading**, an Advanced topic, and the usual way a large app keeps its first download small.

### Budgets

`angular.json` defines size limits:

```json
"budgets": [
  {
    "type": "initial",
    "maximumWarning": "500kB",
    "maximumError": "1MB"
  }
]
```

*Bundle size budgets — exceeding the warning threshold prints a message, and exceeding the error threshold fails the build.*

Budgets exist because bundle size grows quietly. No single change makes an app slow; fifty changes each adding a little do. A build that fails at 1MB forces the conversation at the moment the line is crossed, rather than six months later when it's a large project.

When a budget fails, the usual causes are a large library imported for one function, a dependency pulled in wholesale rather than by specific import, or a section of the app that should be loaded on demand instead of up front.

---

## Where the Built App Goes

The output is static files, so **anything that serves static files can host an Angular app**: S3 with CloudFront, Netlify, Vercel, GitHub Pages, Azure Static Web Apps, Firebase Hosting, or plain nginx.

**No Node.js is required in production.** Node built the app; it has no role in serving it. This surprises people who watched npm install hundreds of packages, and it follows directly from the output being static.

### The One Configuration That's Needed

There is a catch, and everyone hits it once.

In Fundamentals we'll add **routing** — the feature that gives an Angular app multiple URLs, so `/products/42` shows a product page and the back button works, all without the browser ever reloading. Those URLs are handled entirely inside our JavaScript. The server is never asked about them.

Which is fine, right up until someone loads `/products/42` *directly* — a bookmark, a refresh, a link shared in chat. Now the browser does ask the server for that path. The server looks for a file at `/products/42`, finds nothing, and returns **404**.

Nothing is wrong with the app. The path only exists inside our JavaScript, and that JavaScript hasn't loaded yet — the request that would have loaded it is the one that just failed.

The fix is to configure the server to return `index.html` for any path that isn't a real file:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

*An nginx rewrite serving `index.html` for unmatched paths, so the Angular app loads and can handle the URL itself.*

Now `/products/42` returns `index.html`, the app loads, reads the URL it was opened at, and shows the matching page. The equivalent goes by different names — "rewrite all to index.html," "SPA fallback," "history API fallback" — and every static host supports it.

The characteristic symptom is worth committing to memory now, because it'll show up the first time we deploy something with routing: **clicking around inside the app works perfectly, but refreshing the page or opening a link directly gives a 404.** That's this configuration, every time.

---

## Source Maps

Minified production JavaScript is unreadable, which is a problem when something breaks in production. A stack trace pointing at `c` in `main-A7K2XQ9P.js` at column 4,412 is useless.

A **source map** is a file mapping positions in the built output back to the original source. With one loaded, DevTools shows our actual TypeScript — original names, original files, correct line numbers — even though the browser is running the minified code.

Enable them for a production build:

```bash
ng build --source-map
```

*Building with source maps so production errors can be traced back to the original TypeScript.*

Or in `angular.json` for the production configuration.

The tradeoff is that **source maps expose our source code**. Anyone with DevTools open can read the original TypeScript, comments included. For most applications that's a non-issue — the code was already shipped, just minified, and minification is not protection. For proprietary logic, it's a real consideration.

The middle path most teams take: generate source maps, but don't deploy them publicly. Upload them to an error tracking service like Sentry, which uses them to un-minify stack traces server-side. We get readable production errors and the maps never reach a browser.

---

## Key Takeaways

- `ng build` produces static HTML, JavaScript, and CSS in `dist/`. Content-hashed filenames handle cache busting.
- Nothing in `src/` ships. TypeScript is compiled and its types erased; templates become JavaScript; decorators disappear.
- `ng serve` skips optimization for rebuild speed and is not representative of production. Build and serve locally before deploying.
- AOT compilation turns templates into JavaScript at build time, giving faster startup, smaller bundles, and template errors caught at build rather than runtime.
- Bundling reduces request count, tree-shaking removes unreachable code, and minification shrinks what's left.
- Angular makes features opt-in so tree-shaking can work — we ship only the framework we actually use. That's the payoff for the registration step Fundamentals will ask us to do.
- Read transfer size for network cost and raw size for parse cost. Budgets fail the build when bundles grow past a threshold, forcing the conversation early.
- Any static host works, and no Node.js is needed in production.
- Once the app has routing, the server must fall back to `index.html` for unmatched paths — otherwise clicking around works while refreshes and shared links 404.
- Source maps make production stack traces readable and expose source code. Generating them but uploading only to an error tracker is the common compromise.
